export const metadata = { title: "ORION", description: "Descriptivos de Cargo" };
export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
