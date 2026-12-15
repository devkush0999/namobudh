import { useEffect, type ComponentRef, type RefObject } from "react";
import { Platform, ScrollView } from "react-native";

export function useWebCarouselDrag(
  ref: RefObject<ComponentRef<typeof ScrollView> | null>,
  pageWidth: number,
  lastPage: number,
  reduceMotion: boolean,
) {
  useEffect(() => {
    if (Platform.OS !== "web") return;

    // React Native Web returns its scrolling DOM node. Native keeps its pager.
    const node: unknown = ref.current?.getScrollableNode();
    if (!(node instanceof HTMLElement)) return;
    const { cursor, scrollSnapType } = node.style;
    let drag: { id: number; x: number; left: number } | null = null;
    node.style.cursor = "grab";

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || drag) return;
      drag = { id: event.pointerId, x: event.clientX, left: node.scrollLeft };
      node.setPointerCapture(event.pointerId);
      node.style.cursor = "grabbing";
      node.style.scrollSnapType = "none";
      event.preventDefault();
    };
    const onMove = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      node.scrollLeft = drag.left + drag.x - event.clientX;
    };
    const onEnd = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      const delta = drag.x - event.clientX;
      const threshold = Math.min(64, pageWidth * 0.18);
      const start = Math.round(drag.left / pageWidth);
      const step =
        event.type === "pointerup" && Math.abs(delta) >= threshold
          ? Math.sign(delta)
          : 0;
      const page = Math.max(0, Math.min(lastPage, start + step));
      drag = null;
      node.style.cursor = "grab";
      node.style.scrollSnapType = scrollSnapType;
      ref.current?.scrollTo({ x: page * pageWidth, animated: !reduceMotion });
    };
    const onDragStart = (event: DragEvent) => event.preventDefault();
    node.addEventListener("pointerdown", onDown);
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerup", onEnd);
    node.addEventListener("pointercancel", onEnd);
    node.addEventListener("lostpointercapture", onEnd);
    node.addEventListener("dragstart", onDragStart);
    return () => {
      if (drag && node.hasPointerCapture(drag.id))
        node.releasePointerCapture(drag.id);
      node.style.cursor = cursor;
      node.style.scrollSnapType = scrollSnapType;
      node.removeEventListener("pointerdown", onDown);
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerup", onEnd);
      node.removeEventListener("pointercancel", onEnd);
      node.removeEventListener("lostpointercapture", onEnd);
      node.removeEventListener("dragstart", onDragStart);
    };
  }, [ref, pageWidth, lastPage, reduceMotion]);
}
