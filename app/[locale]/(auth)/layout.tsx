import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <a href="/" className="inline-flex items-center gap-2 justify-center">
            <Image src="/logo.png" alt="Recr8t" width={100} height={30} className="h-7 w-auto object-contain" />
          </a>
        </div>
        {children}
      </div>
    </div>
  );
}
