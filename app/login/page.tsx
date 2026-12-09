import type { Metadata } from "next";
import { BadgeCheck, UserRound } from "lucide-react";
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
          <a href="/#Today">Today</a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="accountPage">
        <section className="accountSheet">
          <div className="accountStatus">
            {user ? <BadgeCheck size={20} /> : <UserRound size={20} />}{" "}
            {user ? "Signed in" : "Signed out"}
          </div>
          <h1>{user ? "Your account" : "Sign in to UPA"}</h1>
          {user ? (
            <dl className="accountInfo">
              {user.fullName && (
                <div>
                  <dt>Name</dt>
                  <dd>{user.fullName}</dd>
                </div>
              )}
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Journal storage</dt>
                <dd>Private account</dd>
              </div>
            </dl>
          ) : (
            <p>
              Open your account journal through ChatGPT. To use Google, choose{" "}
              <strong>Continue with Google</strong> on the sign-in screen if
              it’s available for your account.
            </p>
          )}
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
