import { Building2 } from 'lucide-react';


export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-500 p-2">
            <Building2 className="h-6 w-6" aria-hidden />
          </div>
          <span className="text-lg font-semibold">Mini HRMS</span>
        </div>
        <div>
          <h1 className="text-4xl font-semibold leading-tight">
            People, attendance and leave —<br />
            <span className="text-blue-300">managed in one place.</span>
          </h1>
          <p className="mt-4 max-w-md text-navy-200">
            Secure role-based access for administrators and employees, live dashboards and an AI HR assistant.
          </p>
        </div>
        <p className="text-sm text-navy-300">Atbix Infotech Pvt. Ltd. · Technical assignment</p>
      </div>

      <div className="flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="rounded-lg bg-navy-900 p-2">
              <Building2 className="h-6 w-6 text-blue-300" aria-hidden />
            </div>
            <span className="text-lg font-semibold text-navy-900">Mini HRMS</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
