# Sourav Das · Mechanical design and robotics

[Visit the portfolio](https://das2905.github.io/) · [Watch the demos](https://das2905.github.io/#videos)

The portfolio pairs engineering drawings and interactive CAD models with footage of physical prototypes and simulated robots. Each study identifies which results come from physical tests, calculations, finite element analysis or simulation.

## Project guide

| Source repository | Portfolio pages |
|---|---|
| [Go2 hospital convoy](https://github.com/Das2905/go2-hospital-convoy) | [Real robots](projects/go2-leader-follower.html) · [Convoy simulation](projects/go2-convoy.html) |
| [Autonomous hospital bed](https://github.com/Das2905/autonomous-hospital-bed) | [Mechanical design](projects/hospital-bed.html) · [Robotics](projects/hospital-bed-navigation.html) |
| [UR10 sorting cell](https://github.com/Das2905/vacuum-sorting-cell) | [Mechanical design](projects/ur10-suction-gripper.html) · [Robotics](projects/ur10-sorting-cell.html) |
| [Unitree G1 inspection cell](https://github.com/Das2905/HumanoidIQ-Industrial-Autonomous-Robotics) | [Mechanical design](projects/humanoid-gripper.html) · [Robotics](projects/g1-humanoid-autonomy.html) |
| [HexaDrop](https://github.com/Das2905/Agricultural-Drone-Spraying-simulation) | [Mechanical design](projects/hexadrop.html) · [Robotics](projects/spraying-drone-autonomy.html) |
| [Paddy weeding robot](https://github.com/Das2905/paddy-weeding-robot) | [Case study](projects/paddy-weeding-robot.html) |
| [AconityMINI powder unit](https://github.com/Das2905/aconitymini-powder-unit) | [Case study](projects/powder-unit.html) |

[Motorised crop reaper](projects/crop-reaper.html) · [Formula chassis](projects/formula-chassis.html) · [CAE studies](projects/cae-studies.html)

## Preview locally

Run the following command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The site uses static HTML, CSS and JavaScript. No build step is required. The CAD viewer loads GLB models converted from STEP files and uses a local copy of [three.js](https://threejs.org/) r160 (MIT) in `assets/vendor/three`. The site uses no cookies, analytics or third-party requests.

© Sourav Das. Text, images, videos, models and documents may not be reused without permission.
