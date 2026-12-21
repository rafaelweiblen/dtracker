import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";
import { FixDatesButton } from "@/components/fix-dates-button";
import { PairBandCard } from "@/components/pair-band-card";
import { hasActiveHealthDeviceToken } from "@/db/queries/health-device-tokens";

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;
  const paired = user?.id
    ? await hasActiveHealthDeviceToken(user.id)
    : false;

  return (
    <div className="flex flex-col gap-6 p-4">
      <header className="space-y-1">
        <p className="kicker">Conta</p>
        <h1 className="text-display-home">Ajustes</h1>
      </header>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        {user?.image ? (
          <img
            src={user.image}
            alt={user.name ?? "Avatar"}
            className="size-14 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-14 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground">
            {user?.name?.[0]?.toUpperCase() ?? "?"}
          </div>
        )}
        <div className="flex flex-col gap-0.5 overflow-hidden">
          <span className="truncate font-semibold">{user?.name}</span>
          <span className="truncate text-sm text-muted-foreground">
            {user?.email}
          </span>
        </div>
      </div>

      <PairBandCard paired={paired} />
      <FixDatesButton />
      <SignOutButton />
    </div>
  );
}
