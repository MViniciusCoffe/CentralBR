import { Cabecalho } from "../components/Cabecalho/Cabecalho";
import { MapProvider } from "../context/MapContext";
import "../styles/globals.css";

export const metadata = {
  title: {
    default: "CentralBR",
    template: "%s · CentralBR",
  },
  description:
    "Explore as regiões e os estados do Brasil em um globo interativo.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <MapProvider>
          <Cabecalho />
          {children}
        </MapProvider>
      </body>
    </html>
  );
}
