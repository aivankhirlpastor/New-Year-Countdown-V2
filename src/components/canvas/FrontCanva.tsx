import { useEffect, useRef } from "react";
import { CanvasEngine, FrontCanvas, Particle } from "../../classes/classes";
import { clock, ctnset } from "../../exports/frameworks";
import { easings, glowSprite, randomRange } from "../../exports/utils";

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
            tx.fillStyle = "rgba(0, 0, 0, 0.15)";
            tx.fillRect(0, 0, trailBuffer.maincanvas.width, trailBuffer.maincanvas.height);
            tx.globalCompositeOperation = "lighter";
        });

        const engine = new FrontCanvas(canvas);
        engine.setLoop(() => {
            // console.log("drawing", trailBuffer.maincanvas.width);
            // engine.ctx.drawImage(trailBuffer.maincanvas, 0, 0);
            // engine.ctx.fillText("Hello, World", 120, window.innerHeight / 2);
            // engine.ctx.font = "25px Arial";
            // engine.ctx.fillStyle = "white";
            // engine.ctx.fill();

            // trail of half of last minute
            const {d, m, h, s} = ctnset.value.auto[0];

            if (d === 0 && m === 0 && h === 0 && s <= 30) {            
                // top coordinate
                let cor = Math.max(0, Number(clock.value.auto.s) - 30 + (Number(clock.value.auto.ms) / 1000));
                
                // top points
                let offsetUntilNewYear = {
                    top: window.innerHeight * ((cor / 30) / 2),
                    bottom: window.innerHeight - ((window.innerHeight / 2) * (cor / 30))
                };

                let opacity = cor < 26 ? 0.5 * (cor / 26)
                    : cor < 28 && cor >= 26 ? easings.easeOut(0.5 + ((cor - 26) / 2) / 2)
                    : cor < 30 && cor >= 28 ? easings.easeIn((30 - cor) * 0.5)
                    : 0;

                // dealing with four points
                for (let a = 0; a < 4; a++) {
                    let pointX = window.innerWidth * (a % 2);
                    let pointY = Math.floor(a / 2) === 0
                        ? offsetUntilNewYear.top
                        : offsetUntilNewYear.bottom;

                    engine.particles.push(new Particle(
                        pointX, pointY,
                        1.5, "white", opacity,
                        {
                            x: randomRange(-2.8, 2.8, true),
                            y: randomRange(-1.5, 2, true)
                        }, "gravityControlled", glowSprite("white", 6)
                    ));
                }
                // bottom points
                
                // 676 / (2 * (cor / 30)) = 338
            }

            // explosion
            if (Number(clock.value.auto.month) === 1 && Number(clock.value.auto.date) <= 2 && !engine.isNewYear) {
                const countsEachExplosion = 100;
                const angleIncrement = Math.PI * 2 / Math.floor(countsEachExplosion / 2);

                // dealing with both sides
                for (let i = 0; i < countsEachExplosion * 2; i++) {
                    let j = Math.floor(i % countsEachExplosion);

                    // half of countsEachExplosion, i.e. j < 25 = inner shell explosion
                    let posX: number = window.innerWidth * Math.floor(i / countsEachExplosion);
                    let posY: number = window.innerHeight / 2;
                    let velocity = {
                        x: Math.cos(angleIncrement * j) * randomRange(j < 25 ? 3 : 0.8, 5) * 1.6,
                        y: Math.sin(angleIncrement * j) * randomRange(j < 25 ? 3 : 0.8, 5) * 1.6,
                    }

                    engine.particles.push(new Particle(
                        posX, posY, 3, "white", randomRange(0.5, 1, true), velocity, "light", glowSprite("white", 5)
                    ));
                }

                engine.isNewYear = true;
            }

            engine.particles.forEach((p, i) => {
                if (p.alpha > 0) {
                    p.update();
                    p.draw(engine.ctx, "includeGlow");
                    p.draw(trailBuffer.ctx, "excludeGlow");
                } else {
                    // remove the particles out from the array
                    engine.particles.splice(i, 1);
                }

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