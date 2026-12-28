import { Featured } from '@/components/Featured'
import { Hero } from '@/components/Hero'
import { TaskStrip } from '@/components/TaskStrip'

export default function HomePage() {
  return (
    <>
      <Hero />
      <TaskStrip />
      <Featured />
    </>
  )
}
