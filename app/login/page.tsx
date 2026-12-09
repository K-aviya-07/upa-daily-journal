import type { Metadata } from "next";
import { Wordmark, ThemeSwitch } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import {
  getChatGPTUser,
  chatGPTSignInPath,
  chatGPTSignOutPath,
} from "@/app/chatgpt-auth";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your account · UPA" };
export default async function Login() {
  const user = await getChatGPTUser();
  return (
    <div className="frontDoor">
      <header className="masthead">
        <Wordmark home />
        <div>
          <a href="/#Welcome">Home</a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="accountPage">
        <div className="accountSlip" aria-hidden="true">
          <div className="slipLines" />
          <span>UPA</span>
          <i />
        </div>
        <section>
          <p className="folioLabel">Journal account</p>
          <h1>{user ? "Welcome back." : "Sign in to your journal."}</h1>
          <p>
            {user
              ? "You’re signed in as " +
                user.displayName +
                ". Your checklists, workouts and daily logs are ready."
              : "Continue to ChatGPT’s secure sign-in screen. Choose “Continue with Google” there if your account supports it."}
          </p>
          <LoginAction
            signedIn={!!user}
            href={user ? "/#Today" : chatGPTSignInPath("/#Today")}
          />
          {user ? (
            <a
              className="underLink"
              target="_top"
              href={chatGPTSignOutPath("/login")}
            >
              Sign out of this account
            </a>
          ) : (
            <a className="underLink" href="/#Today">
              Use this device journal
            </a>
          )}
        </section>
      </main>
    </div>
  );
}
