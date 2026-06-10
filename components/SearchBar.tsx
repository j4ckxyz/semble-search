type Props = {
  defaultValue?: string
  scope?: string
}

export default function SearchBar({ defaultValue, scope = 'following' }: Props) {
  return (
    <form action="/search" method="GET" className="flex-1 min-w-0 max-w-xl">
      <input type="hidden" name="scope" value={scope} />
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search Semble"
        required
        className="search-input search-input-sm"
      />
    </form>
  )
}
