import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Topbar() {
  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-7 flex-shrink-0">
      <div className="relative w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input placeholder="Axtar..." className="pl-9 bg-slate-50 border-slate-200" />
      </div>
      <div className="relative cursor-pointer text-slate-500 hover:text-slate-700 transition-colors">
        <Bell size={20} />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
      </div>
    </header>
  );
}
