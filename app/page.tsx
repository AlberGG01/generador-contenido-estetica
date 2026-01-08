import { GenerateForm } from '@/components/GenerateForm';

export default function Home() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container max-w-3xl mx-auto">
        <header className="header mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            ✨ Generador de Contenido
          </h1>
          <p className="text-white/90 text-lg">
            Crea contenido promocional profesional para tu negocio de estética
          </p>
        </header>

        <GenerateForm />
      </div>
    </div>
  );
}
