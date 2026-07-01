type PlaceholderPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function PlaceholderPage({ eyebrow, title, description }: PlaceholderPageProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl flex-col justify-center px-6 py-16">
      <p className="text-sm uppercase tracking-[0.28em] text-archive-amber">{eyebrow}</p>
      <h1 className="mt-4 font-display text-5xl text-archive-paper md:text-7xl">{title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-300">{description}</p>
    </section>
  );
}
