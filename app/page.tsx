import Approach from "./components/Approach";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Work from "./components/Work";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Approach />
        <Work />
      </main>
      <Footer />
    </>
  );
}
