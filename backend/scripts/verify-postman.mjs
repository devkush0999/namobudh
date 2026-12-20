import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const load = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');
const collection = JSON.parse(load('postman/NamoBudha.postman_collection.json'));
const environment = JSON.parse(load('postman/NamoBudha-Local.postman_environment.json'));
const variables = new Set(environment.values.map(v=>v.key));
const templates = new Set();
let requests = 0, scripts = 0;
function check(node) {
  for (const event of node.event ?? []) {
    new Function(event.script.exec.join('\n'));
    scripts++;
  }
  if (node.request) {
    requests++;
    const {method,url} = node.request;
    templates.add(method+' '+url.split('?')[0].replace('{{base_url}}','').replace(/{{\w+}}/g,'{id}'));
    for(const [,key] of JSON.stringify(node.request).matchAll(/{{(\w+)}}/g)){
      assert(variables.has(key),'Missing environment key '+key);
    }
  }
  for (const child of node.item ?? []) check(child);
}
check(collection);
const source = load('internal/httpapi/router.go')+load('internal/httpapi/product.go')+load('internal/httpapi/admin.go');
const routes = new Set(Array.from(source.matchAll(/"((?:GET|POST|PUT|DELETE|PATCH) \/[^"]+)"/g),m=>m[1]));
for (const route of routes) assert(templates.has(route),'Missing request '+route);
for (const route of templates) assert(routes.has(route),'Unknown route '+route);
console.log({requests,scripts,routes:routes.size});
