function Navbar() {

  return (

    <nav className="border-b border-slate-800 bg-slate-950">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <h1 className="text-2xl font-bold text-cyan-400">

          LoanPro AI

        </h1>

        <div className="flex items-center gap-6 text-sm text-slate-300">

          <span>
            Secure Application
          </span>

          <span>
            256-bit Encryption
          </span>

        </div>

      </div>

    </nav>
  );
}

export default Navbar;