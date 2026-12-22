import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children, connected }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <Header connected={connected} />

      <div className="flex">

        <Sidebar />

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 lg:p-8">

          {children}

        </main>

      </div>

    </div>
  );
}
