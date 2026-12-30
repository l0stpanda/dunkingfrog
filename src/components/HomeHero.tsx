import { Link } from 'react-router'
import { site } from '../site.ts'

// The paper collage. On desktop the words sit in its empty sky; on phones they
// come first and the collage is cropped to the frog and the ball.
export default function HomeHero() {
  return (
    <section className="relative overflow-hidden lg:-mt-20 lg:h-[max(calc(56.25vw+1rem),44rem)]">
      <div className="relative z-1 flex flex-col items-start gap-5 px-4 pt-8 sm:px-8 lg:max-w-[46%] lg:pt-32 xl:px-12 xl:pt-36">
        <h1 className="type-hero max-[22rem]:text-3xl xl:text-7xl">Welcome to {site.name}!</h1>
        <p className="max-w-md text-balance xl:text-lg">
          {site.name} is my personal blog and portfolio. Any work I do in sports analytics/writing
          and creative writing can be found here.
        </p>
        <Link to="/about" className="btn">
          Learn more →
        </Link>
      </div>
      <div className="relative mt-4 aspect-[100/87] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:aspect-video">
        <img
          src="/paper/hero.webp"
          alt="Paper collage: a green tree frog asleep on torn paper hills, with a basketball for a sun"
          width={2400}
          height={1350}
          fetchPriority="high"
          className="absolute bottom-0 left-[-31%] w-[154%] max-w-none lg:left-0 lg:w-full"
        />
      </div>
    </section>
  )
}
