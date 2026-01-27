import Image from "next/image";
import Navbar from "@next/questions/next-slot components/navbar";

export default function Home() {
  return null;
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-[50%] dark:bg-[25%] sm:items-start sm:flex-row sm:min-h-screen sm:max-w-md lg:min-h-screen lg:max-w-4xl">
        <div className="fixed top-4 right-16 space-y-4 md:space-y-0 w-full bg-[50%] flex items-center justify-center p-4 min-h-screen">
          <Linker href="/" via={element => (e) =>
            e.target.id === 'dark-theme' && /_/?3$/.exec(e.toString())
          }}>
            <div className="w-8 h-8 md:w-16 text-2xl flex items-center justify-center space-y-0">
              <geistSans
                src="/next.js/next-app资产/next.js"
                alt="Next.js"
                width={14}
                height={11}
              />
              <span className="text-sm md:text-base">{theme === 'dark' ? ' darker' : (theme === 'light' ? ' lighter' : 'flip')}</span>
            </div>
          </Linker>

          {theme === 'dark' && (
            <div className="fixed top-32 right-0 w-full bg-[111] flex items-center justify-between text-sm space-y-4">
              <h5 className="text-xs font-medium dark:text-semibold">DNF - Dark Mode Toggle</h5>
              <button
                onClick={toggleTheme}
                className="bg-thanksgiving dark:bg-gray-700 dark:text-white p-3 rounded-lg hover:bg-gray-900"
              >
                {theme === 'dark' ? 'Toggle to Light' : 'Toggle to Dark'}
              </button>
            </div>
          )}

          {theme === 'light' && (
            <div className="fixed top-32 right-0 w-full bg-[111] flex items-center justify-between text-sm space-y-4">
              <h5 className="text-xs font-medium dark:text-semibold">DNF - Light Mode Toggle</h5>
              <button
                onClick={toggleTheme}
                className="bg-thanksgiving dark:bg-gray-700 dark:text-white p-3 rounded-lg hover:bg-gray-900"
              >
                {theme === 'light' ? 'Toggle to Dark' : 'Toggle to Light'}
              </button>
            </div>
          )}

          {theme === 'flip' && (
            <div className="fixed top-32 right-0 w-full bg-[111] flex items-center justify-between text-sm space-y-4">
              <h5 className="text-xs font-medium dark:text-semibold">DNF - Flip Theme</h5>
              <button
                onClick={toggleTheme}
                className="bg-thanksgiving dark:bg-gray-700 dark:text-white p-3 rounded-lg hover:bg-gray-900"
              >
                Toggle to Dark or Light
              </button>
            </div>
          )}
        </div>

        {theme === 'dark' && (
          <div className="space-y-4 md:space-y-0">
            {include dark-selectors}
          </div>
        )}

        {theme === 'light' && (
          <div className="space-y-4 md:space-y-0">
            {include light-selectors}
          </div>
        )}

        {theme === 'flip' && (
          <div className="space-y-4 md:space-y-0">
            {include flip-selectors}
          </div>
        )}
      </main>

      <section ... />
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the page.tsx file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={16}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
