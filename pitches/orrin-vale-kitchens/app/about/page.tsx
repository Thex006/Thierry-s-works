export default function About() {
  return (
    <main id="main" className="mx-auto min-h-svh max-w-[680px] px-4 py-24">
      <h1 className="heading-2">About this example</h1>
      <div className="title-2 mt-8 space-y-6">
        <p>Kitebright Studio made this website to show what we can build. Orrin Vale Kitchens is a made-up brand. Its address, phone number and email are not real, so nothing you send there will arrive.</p>
        <p>The page sets no cookies, stores nothing and has no forms to send. The planner works on your own device. The email buttons only open your own email app.</p>
        <p>To talk about a website like this one, email <a className="underline" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a>.</p>
        <p><a className="btn button-md" href="/">Back to the website</a></p>
      </div>
    </main>
  );
}
