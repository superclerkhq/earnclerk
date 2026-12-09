import { useMutation } from "@tanstack/react-query"
import { useNavigate, useParams } from "@tanstack/react-router"

import { creatorClient } from "@/api"
import { Button, Field, fields, PlatformList, Problem, TextInput, Wordmark } from "@/components/ui"

/** Anyone with a campaign's open link joins it with a name and an email, and gets their own page. */
export default function JoinPage() {
  const { code } = useParams({ from: "/join/$code" })
  const navigate = useNavigate()
  const join = useMutation({
    // Joining sends no credential: the campaign's open link is all it takes.
    mutationFn: ({ name, email }: Record<string, string>) =>
      creatorClient(null).creator.create({ inviteCode: code, name, email }),
    onSuccess: (joined) => navigate({ to: "/c/$token", params: { token: joined.token } }),
  })
  return (
    <div className="app-viewport overflow-y-auto">
      <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-16">
        <Wordmark />
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight">Join the campaign</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            You get your own page to connect your accounts, submit posts and see what you earn. Keep its link: it is how
            you come back.
          </p>
        </div>
        <p className="text-[13px] text-muted-foreground">
          <PlatformList />
        </p>
        <form className="space-y-4" onSubmit={(event) => join.mutate(fields(event))}>
          <Field label="Your name">
            <TextInput name="name" required maxLength={200} />
          </Field>
          <Field label="Email">
            <TextInput name="email" type="email" required maxLength={320} />
          </Field>
          <Button type="submit" size="lg" pending={join.isPending} className="w-full justify-center">
            Join
          </Button>
          <Problem error={join.error} />
        </form>
        {/* Someone the brand already has joins from their own page, so an email alone never opens another person's. */}
        <p className="text-xs text-muted-foreground">
          Already have a page from this brand? Join from it with this code:{" "}
          <code className="text-foreground">{code}</code>
        </p>
      </main>
    </div>
  )
}
