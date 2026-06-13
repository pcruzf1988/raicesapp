import { BottomTabBar } from '@/components/layout/bottom-tab-bar'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <div className="pb-16">{children}</div>
      <BottomTabBar />
    </>
  )
}
