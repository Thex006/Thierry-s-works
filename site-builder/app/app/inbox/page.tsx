import { Tray } from "@phosphor-icons/react/dist/ssr";
import { currentUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { timeAgo } from "@/lib/time";

export const metadata = { title: "Inbox" };

type Msg = { id: string; name: string; email: string; message: string; read: boolean; created_at: string; site: string };

export default async function Inbox() {
  const user = (await currentUser())!;
  const msgs = await q<Msg>(
    `select m.id, m.name, m.email, m.message, m.read, m.created_at, s.name as site
     from form_messages m join sites s on s.id = m.site_id where s.user_id = $1 order by m.created_at desc limit 200`,
    [user.id],
  );
  if (msgs.some((m) => !m.read)) {
    await q("update form_messages set read = true where site_id in (select id from sites where user_id = $1)", [user.id]);
  }
  return (
    <div className="mx-auto max-w-[900px]">
      <h1 className="text-[40px] font-semibold leading-none tracking-[-0.03em]">Inbox</h1>
      <p className="mt-3 text-ink-2">Messages sent through the contact form on your live sites.</p>
      {msgs.length === 0 ? (
        <div className="mt-8 grid place-items-center rounded-[28px] border-2 border-dashed border-line px-6 py-20 text-center">
          <Tray size={36} className="text-ink-3" />
          <p className="mt-4 text-xl font-semibold">No messages yet</p>
          <p className="mt-1 max-w-[40ch] text-ink-2">When someone fills in the contact form on a published site, it shows up here.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {!m.read && <span className="h-2 w-2 rounded-full bg-cobalt" aria-label="New" />}
                <p className="font-semibold">{m.name}</p>
                <a href={`mailto:${m.email}`} className="text-sm text-cobalt hover:underline">{m.email}</a>
                <span className="ml-auto text-sm text-ink-3">{m.site} · {timeAgo(m.created_at)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
