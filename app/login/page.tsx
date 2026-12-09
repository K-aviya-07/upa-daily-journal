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
          <a href="/#Today">Today</a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="accountPage">
        <section className="accountSheet">
          <div className="accountStatus">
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
                <dt>Signed in through</dt>
                <dd>ChatGPT</dd>
              </div>
            </dl>
          ) : (
            <p>
              Using a Google account? Open ChatGPT sign-in below, then choose{" "}
              <strong>Continue with Google</strong> if offered. Use the account
              you used for this journal.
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
              Sign out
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
