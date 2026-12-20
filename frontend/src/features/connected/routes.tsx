import type { ComponentType } from "react";
import type { Route } from "../../model";
import { ConnectedAuth } from "../auth/screens/ConnectedAuth";
import { Home, Menu } from "./Home";
import { Account, Preferences, Privacy, Support } from "./Account";
import { Villages, Community, ReviewQueue } from "./Community";
import { EventList, EventDetails, NewEvent } from "./Events";

import {
  Directory,
  Business,
  Enquiries,
  CreateListing,
  MySubmissions,
} from "./Business";
import { Learning } from "./Learning";
import { Inbox } from "./Inbox";
import { Family, Centres, CentreDetail } from "./Family";
export const liveScreens: Partial<Record<Route, ComponentType>> = {
  M04: NewEvent,
  B01: Learning,
  B03: Learning,
  ED01: Learning,
  N01: Inbox,
  S01: Centres,
  T03: Centres,
  T01: CentreDetail,
  F01: Family,
  BL01: Directory,
  VB01: Directory,
  VB04: CreateListing,
  VB09: MySubmissions,
  VE06: MySubmissions,
  BL03: Business,
  BL05: Enquiries,
  A01: ConnectedAuth,
  A02: ConnectedAuth,
  H01D: Home,
  D01: Menu,
  P01: Account,
  P02: Preferences,
  P03: Privacy,
  D03: Support,
  L01: Villages,
  L02: Villages,
  VG01: Villages,
  VG02: Villages,
  VG03: ReviewQueue,
  CM01: Community,
  CM02: Community,
  CM05: Community,
  C01: EventList,
  V01: EventList,
  VE01: EventList,
  VE02: EventDetails,
  VE04: NewEvent,
};
