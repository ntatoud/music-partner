import { createFileRoute, Outlet } from "@tanstack/react-router";

import { TabsLayout } from "#/modules/layout/tabs-layout.tsx";

const Tabs = () => (
  <TabsLayout>
    <Outlet />
  </TabsLayout>
);

export const Route = createFileRoute("/_tabs")({ component: Tabs });
