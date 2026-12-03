import Image from "next/image";
import Link from "next/link";
import { profile } from "@/profile";

export const metadata = { title: `About — ${profile.displayName}` };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
      <div className="grid items-center gap-6 sm:grid-cols-[14rem_1fr] sm:gap-10">
        <Image
          src={profile.photoPath}
          alt={profile.displayName}
          width={448}
          height={448}
          sizes="(min-width: 640px) 224px, 192px"
          className="aspect-square w-48 rounded-2xl object-cover sm:w-full"
        />

        <div>
          <h1 className="text-4xl leading-tight sm:text-5xl">
            {profile.displayName}
          </h1>
          <p className="mt-2 text-sm font-semibold text-accent">
            From {profile.hometown}
          </p>
          <p className="mt-4 max-w-prose leading-relaxed">
            {profile.bio}
          </p>
        </div>
      </div>

      <section className="mt-10 rounded-r-xl border-l-4 border-accent bg-surface p-5 sm:mt-12 sm:p-7">
        <h2 className="text-2xl">A decision I’m proud of</h2>
        <p className="mt-3 max-w-prose leading-relaxed">
          {profile.decisionImProudOf}
        </p>
        <Link
          href="/capstone"
          className="mt-4 inline-block font-semibold text-accent underline underline-offset-4"
        >
          Read my capstone report
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">A few fun facts</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {profile.funFacts.map((fact) => (
            <li
              key={fact}
              className="rounded-xl border border-line bg-surface px-4 py-3"
            >
              {fact}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}