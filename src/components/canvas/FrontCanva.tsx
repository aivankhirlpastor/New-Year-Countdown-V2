import { useEffect, useRef } from "react";
import { CanvasEngine, FrontCanvas, Particle } from "../../classes/classes";
import { clock, ctnset } from "../../exports/frameworks";
import { randomRange } from "../../exports/utils";

function FrontCanva(): React.JSX.Element {
    const frontcanvaRef = useRef<HTMLCanvasElement | null>(null);
    const frontcanvaEngineRef = useRef<FrontCanvas | null>(null);

    useEffect(() => {
        // canvas assembly
        var canvas = frontcanvaRef?.current;

        if (!canvas) return;

        // offscreen buffer
        const trailBuffer = new CanvasEngine(document.createElement("canvas"), "image", false);
        trailBuffer.setLoop(() => {
            const tx = trailBuffer.ctx;

            tx.globalCompositeOperation = "destination-out";
            tx.fillStyle = "rgba(0, 0, 0, 0.18)";
            tx.fillRect(0, 0, trailBuffer.maincanvas.width, trailBuffer.maincanvas.height);
            tx.globalCompositeOperation = "lighter";
        });

        const engine = new FrontCanvas(canvas);
        engine.setLoop(() => {
            // trailBuffer

            // console.log("drawing", trailBuffer.maincanvas.width);
            engine.ctx.drawImage(trailBuffer.maincanvas, 0, 0);
            engine.ctx.fillText("Hello, World", 120, window.innerHeight / 2);
            engine.ctx.font = "25px Arial";
            engine.ctx.fillStyle = "white";
            engine.ctx.fill();

            // trail of half of last minute
            // console.log(ctnset.value.auto[0].s);
            const {d, m, h, s} = ctnset.value.auto[0];

            if (
                d === 0 && m === 0 && h === 0 &&
                s <= 30
            ) {
                // const u = window.innerHeight / 2
                console.log(window.innerHeight);

                // 676 / (2 * (_ / 30)) = 338

            }


            // engine;

            // explosion
            if (Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2 && !engine.isNewYear) {
                const countsEachExplosion = 120;
                const angleIncrement = Math.PI * 2 / Math.floor(countsEachExplosion / 2);

                // dealing with both sides
                for (let i = 0; i < countsEachExplosion * 2; i++) {
                    let j = Math.floor(i % countsEachExplosion);

                    // half of countsEachExplosion, i.e. j < 25 = inner shell explosion
                    let posX: number = window.innerWidth * Math.floor(i / countsEachExplosion);
                    let posY: number = window.innerHeight / 2;
                    let velocity = {
                        x: Math.cos(angleIncrement * j) * randomRange(j < 25 ? 3 : 0.8, 5) * 1.5,
                        y: Math.sin(angleIncrement * j) * randomRange(j < 25 ? 3 : 0.8, 5) * 1.5,
                    }

                    engine.particles.push(new Particle(
                        posX, posY, 2.7, "white", randomRange(0.5, 1, true), velocity
                    ));
                }

                engine.isNewYear = true;
            }

            engine.particles.forEach((p, _) => {
                p.update();
                p.draw(engine.ctx);
                p.draw(trailBuffer.ctx);
            });
        });

        // console.log(engine.particles);

        frontcanvaEngineRef.current = engine;

        // initialise all the canvas
        engine.initialise();
        trailBuffer.initialise();

        return () => {
            engine.destroy();
            trailBuffer.destroy();

            frontcanvaEngineRef.current = null;
        };
    }, []);

    return (
        <canvas
            ref={frontcanvaRef}
            // style={{
            //     width: dimension.width + "px",
            //     height: dimension.height + "px"
            // }}
            
        />
    );
}

export default FrontCanva;