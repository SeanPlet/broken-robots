import { LoopVideo, av1, h264 } from "../../../components/LoopVideo.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { isOut } from "../../platforms.ts";
import { haikona as game } from "../meta.ts";
import logo from "../media/brand/logo-960.webp";
import logoSmall from "../media/brand/logo-480.webp";
import "./hero.css";

const stage = `${import.meta.env.BASE_URL}games/haikona/stage`;

/**
 * The game's menu, brought to the web: four animals on the big round table,
 * with the crowd behind them.
 */
export function Hero() {
  return (
    <section className="hk-hero" aria-labelledby="hk-title">
      <div className="hk-stage">
        <img
          src={`${stage}.webp`}
          srcSet={`${stage}-960.webp 960w, ${stage}.webp 1920w`}
          sizes="max(100vw, 178vh)"
          width="1920"
          height="1080"
          alt="A duck in a propeller cap, a frog, a pig in a bow tie and a penguin in red glasses stand on a big round table."
          fetchPriority="high"
        />
        <LoopVideo
          sources={[
            { src: `${stage}.webm`, type: av1 },
            { src: `${stage}.mp4`, type: h264 },
          ]}
          width={1920}
          height={1080}
        />
      </div>

      <div className="hk-hero-words">
        <h1 id="hk-title">
          <img
            src={logo}
            srcSet={`${logoSmall} 480w, ${logo} 960w`}
            sizes="(max-width: 60rem) 70vw, 32rem"
            width="960"
            height="504"
            alt={game.name}
            fetchPriority="high"
          />
        </h1>
        <div className="hk-hero-panel hk-panel">
          <p className="hk-hero-tagline">{game.tagline}</p>
          <p>
            Get rid of your cards first. Everybody else will try to stop you.
          </p>
          <h2 className="hk-hero-where">
            {isOut(game) ? "Get it for" : "Coming to"} PC, phones and tablets
          </h2>
          <PlatformBadges platforms={game.platforms} links={game.storeLinks} />
        </div>
      </div>
    </section>
  );
}
