import { Instagram, BarChart3, CalendarDays, Users, Newspaper, Search, Download, ListChecks } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Content", url: "/", icon: Instagram },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "SEO", url: "/seo", icon: Search },
  { title: "Kalender", url: "/calendar", icon: CalendarDays },
  { title: "Concurrenten", url: "/competitors", icon: Users },
  { title: "Nieuws", url: "/news", icon: Newspaper },
  { title: "Notion Taken", url: "/notion", icon: ListChecks },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-label="DB Sport">
              <path d="M4 4h8c4.4 0 8 3.6 8 8s-3.6 8-8 8H4V4z" stroke="white" strokeWidth="2.5" fill="none"/>
              <path d="M8 8h4c2.2 0 4 1.8 4 4s-1.8 4-4 4H8V8z" stroke="white" strokeWidth="1.5" fill="none"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-sidebar-foreground" data-testid="text-brand-name">DB Sport</p>
            <p className="text-xs text-muted-foreground">Content Dashboard</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Beheer</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                const isHome = item.url === "/" && location === "/";
                const active = isActive || isHome;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link href={item.url} data-testid={`nav-${item.title.toLowerCase()}`}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <a
          href="https://www.perplexity.ai/computer"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          data-testid="link-attribution"
        >
          Created with Perplexity Computer
        </a>
      </SidebarFooter>
    </Sidebar>
  );
}
