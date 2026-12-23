import SEO from '../components/SEO'
import Hero from '../components/Hero'
import Featured from '../components/Featured'
import SellCar from '../components/SellCar'
import Included from '../components/Included'
import Financing from '../components/Financing'
import Contact from '../components/Contact'

export default function HomePage() {
  return (
    <>
      <SEO url="/" />
      <Hero />
      <Featured />
      <Financing />
      <Included />
      <SellCar />
      <Contact />
    </>
  )
}
