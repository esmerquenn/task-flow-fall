import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSpaces, useCreateSpace } from "../../api/hooks/useSpaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  Folder,
  Hash,
  Check,
  X,
  Sparkles,
  ExternalLink,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/team", label: "Komanda", icon: Users },
  { to: "/activity", label: "Aktivlik", icon: Activity },
  { to: "/settings", label: "Parametrlər", icon: Settings },
];

export default function Sidebar() {
  const { user, workspace, logout } = useAuth();
  const navigate = useNavigate();
  const { data: spaces, isLoading } = useSpaces(workspace?.id);
  const createSpace = useCreateSpace(workspace?.id);

  const [expandedSpaces, setExpandedSpaces] = useState({});
  const [spacesOpen, setSpacesOpen] = useState(true);
  const [showNewSpace, setShowNewSpace] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState("");

  const toggleSpace = (spaceId) => {
    setExpandedSpaces((prev) => ({
      ...prev,
      [spaceId]: !prev[spaceId],
    }));
  };

  const handleCreateSpace = async (e) => {
    e.preventDefault();
    if (!newSpaceName.trim()) return;

    try {
      await createSpace.mutateAsync({ name: newSpaceName.trim() });
      setNewSpaceName("");
      setShowNewSpace(false);
    } catch (error) {
      console.error("Failed to create space:", error);
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside className="w-64 bg-gradient-to-b from-violet-950 to-slate-950 flex flex-col flex-shrink-0 h-screen sticky top-0 border-r border-violet-900/50">
        {/* Header */}
        <div className="p-4 border-b border-violet-800/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-500/25">
              T
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold tracking-tight">TaskFlow</p>
              <p className="text-violet-300/60 text-xs truncate">{workspace?.name}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
          {/* Dashboard */}
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-violet-500/20 text-white shadow-sm"
                  : "text-violet-200/70 hover:text-white hover:bg-white/5"
              }`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          {/* Spaces Section */}
          <div className="pt-4">
            <Collapsible open={spacesOpen} onOpenChange={setSpacesOpen}>
              <div className="flex items-center justify-between px-3 mb-1">
                <CollapsibleTrigger className="flex items-center gap-2 text-[11px] font-semibold text-violet-400/60 uppercase tracking-widest hover:text-violet-300 transition-colors">
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-200 ${spacesOpen ? "" : "-rotate-90"}`}
                  />
                  Spaces
                </CollapsibleTrigger>
                <div className="flex items-center gap-0.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => navigate("/spaces")}
                        className="p-1.5 rounded-lg text-violet-400/60 hover:text-violet-300 hover:bg-violet-500/10 transition-all"
                      >
                        <ExternalLink size={12} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-violet-950 border-violet-800 text-violet-100">
                      Spaces-i idarə et
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => {
                          setShowNewSpace(true);
                          setSpacesOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-violet-400/60 hover:text-violet-300 hover:bg-violet-500/10 transition-all"
                      >
                        <Plus size={14} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-violet-950 border-violet-800 text-violet-100">
                      Yeni space yarat
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <CollapsibleContent className="space-y-0.5">
                {/* New Space Input */}
                {showNewSpace && (
                  <form onSubmit={handleCreateSpace} className="px-1 py-1.5">
                    <div className="flex items-center gap-1.5 bg-violet-500/10 border border-violet-500/20 rounded-xl p-1.5">
                      <div className="w-6 h-6 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                        <Sparkles size={12} className="text-violet-400" />
                      </div>
                      <Input
                        type="text"
                        value={newSpaceName}
                        onChange={(e) => setNewSpaceName(e.target.value)}
                        placeholder="Space adı..."
                        className="h-7 text-xs bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-white placeholder:text-violet-400/50 px-2"
                        autoFocus
                      />
                      <Button
                        type="submit"
                        size="icon"
                        className="h-6 w-6 rounded-lg bg-violet-500 hover:bg-violet-400 text-white"
                        disabled={createSpace.isPending || !newSpaceName.trim()}
                      >
                        <Check size={12} />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 rounded-lg text-violet-400 hover:text-white hover:bg-violet-500/20"
                        onClick={() => {
                          setShowNewSpace(false);
                          setNewSpaceName("");
                        }}
                      >
                        <X size={12} />
                      </Button>
                    </div>
                  </form>
                )}

                {/* Spaces List */}
                {isLoading ? (
                  <div className="px-3 py-4 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                  </div>
                ) : spaces?.length === 0 && !showNewSpace ? (
                  <button
                    onClick={() => setShowNewSpace(true)}
                    className="w-full flex items-center gap-3 px-3 py-3 text-violet-400/60 hover:text-violet-300 hover:bg-violet-500/10 rounded-xl transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center group-hover:bg-violet-500/20 transition-colors">
                      <Plus size={16} className="text-violet-400" />
                    </div>
                    <span className="text-sm">İlk space-i yarat</span>
                  </button>
                ) : (
                  spaces?.map((space) => (
                    <Collapsible
                      key={space.id}
                      open={expandedSpaces[space.id]}
                      onOpenChange={() => toggleSpace(space.id)}
                    >
                      <CollapsibleTrigger className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-violet-200/80 hover:text-white hover:bg-white/5 rounded-xl transition-all group">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center group-hover:from-violet-500/30 group-hover:to-purple-500/30 transition-all">
                          <Folder size={14} className="text-violet-400" />
                        </div>
                        <span className="flex-1 text-left truncate font-medium">{space.name}</span>
                        <span className="text-[10px] text-violet-400/50 bg-violet-500/10 px-1.5 py-0.5 rounded-md font-medium">
                          {space.projects_count || 0}
                        </span>
                        <ChevronDown
                          size={14}
                          className={`text-violet-400/40 transition-transform duration-200 ${
                            expandedSpaces[space.id] ? "" : "-rotate-90"
                          }`}
                        />
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="ml-5 pl-3 border-l border-violet-700/30 space-y-0.5 py-1">
                          {space.projects?.map((project) => (
                            <NavLink
                              key={project.id}
                              to={`/projects/${project.id}/kanban`}
                              className={({ isActive }) =>
                                `flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-all ${
                                  isActive
                                    ? "bg-violet-500/20 text-white"
                                    : "text-violet-300/60 hover:text-white hover:bg-white/5"
                                }`
                              }
                            >
                              <Hash size={12} className="text-violet-400/60" />
                              <span className="truncate">{project.name}</span>
                              {project.status === "active" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 ml-auto" />
                              )}
                            </NavLink>
                          ))}

                          {/* Add project button */}
                          <button
                            onClick={() => navigate(`/projects?space=${space.id}`)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-violet-400/50 hover:text-violet-300 rounded-lg transition-all hover:bg-violet-500/10"
                          >
                            <Plus size={12} />
                            <span>Proyekt əlavə et</span>
                          </button>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))
                )}
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Divider */}
          <div className="my-4 border-t border-violet-800/20" />

          {/* Other nav items */}
          <div className="space-y-0.5">
            {navItems.slice(1).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-violet-500/20 text-white shadow-sm"
                      : "text-violet-200/70 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <item.icon size={18} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-violet-800/30">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-violet-500/20">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-violet-400/50 text-xs capitalize">{workspace?.pivot?.role || "admin"}</p>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="text-violet-400/60 hover:text-white hover:bg-violet-500/20 h-8 w-8 rounded-lg"
                >
                  <LogOut size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-violet-950 border-violet-800 text-violet-100">
                Çıxış
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
