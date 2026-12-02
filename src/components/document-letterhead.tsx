type DocumentLetterheadProps = {
  title: string;
  children: React.ReactNode;
  footerText?: string;
};

export function DocumentLetterhead({
  title,
  children,
  footerText = "SignTech info&marketing Powered by SIGN GENESIS",
}: DocumentLetterheadProps) {
  return (
    <article className="mx-auto min-h-[1120px] max-w-[820px] bg-white p-8 text-black shadow-sm print:min-h-screen print:max-w-none print:p-8 print:shadow-none">
      <header className="grid grid-cols-[1fr_1fr_0.9fr] items-start gap-8 text-[15px] leading-tight">
        <img
          alt="SignTech Info & Marketing"
          className="mt-1 w-64"
          src="/brand/signtech-logo.png"
        />
        <div className="space-y-1">
          <p>MOB : +91 7012 808 718</p>
          <p className="pl-12">+91 7034 076 484</p>
          <p>MAIL : info@signtechinm.com</p>
          <p>WEB : www.signtechinm.com</p>
        </div>
        <div className="space-y-1">
          <p>3 WAY JUNCTION</p>
          <p>PERINGOTTUKARA</p>
          <p>KERALA - INDIA</p>
          <p>680565</p>
        </div>
      </header>

      <div className="mt-6 h-1 bg-amber-400" />

      <h1 className="mt-20 text-center text-2xl font-bold uppercase underline">
        {title}
      </h1>

      <section className="relative mt-16">
        <img
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-32 w-[420px] -translate-x-1/2 opacity-10"
          src="/brand/signtech-logo.png"
        />
        <div className="relative">{children}</div>
      </section>

      <footer className="mt-28">
        <div className="h-1 bg-amber-400" />
        <p className="mt-5 text-center text-lg">
          SignTech info&marketing Powered by{" "}
          <span className="font-bold">SIGN GENESIS</span>
        </p>
        {footerText ? <p className="sr-only">{footerText}</p> : null}
      </footer>
    </article>
  );
}
