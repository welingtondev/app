import GroupsV2Screen from "./groups-v2-screen";

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    status?: string;
  }>;
}) {
  const params = await searchParams;

  return <GroupsV2Screen error={params.error} status={params.status} />;
}
