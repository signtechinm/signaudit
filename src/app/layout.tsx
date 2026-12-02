import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignTech Operations",
  description: "Business management platform for SignTech",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="dark" lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script id="ignore-metamask-connection-error" strategy="beforeInteractive">
          {`
              window.addEventListener("unhandledrejection", function (event) {
                var reason = event.reason;
                var message = reason && reason.message ? String(reason.message) : String(reason || "");
                var stack = reason && reason.stack ? String(reason.stack) : "";
                var isMetaMaskConnectionError =
                  message.indexOf("Failed to connect to MetaMask") !== -1 &&
                  (stack.indexOf("chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn/") !== -1 ||
                    stack.indexOf("MetaMask") !== -1);

                if (isMetaMaskConnectionError) {
                  event.preventDefault();
                  event.stopImmediatePropagation();
                }
              }, true);
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
