import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, ContactShadows, Grid, Trail } from "@react-three/drei";
import * as THREE from "three";

/* ─── Custom GLTF Model (Photorealistic Base) ───────────────────────────────── */
const CustomGLTFModel = ({ url, onLoaded }) => {
  const { scene } = useGLTF(url);
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    
    const carMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#222222"),
      metalness: 0.8,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = carMaterial;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);
  
  useEffect(() => {
    if (clonedScene) {
      const box = new THREE.Box3().setFromObject(clonedScene);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 2.0 / maxDim; 
      clonedScene.scale.setScalar(scale);
      
      const center = box.getCenter(new THREE.Vector3());
      clonedScene.position.sub(center.multiplyScalar(scale));
      clonedScene.rotation.y = -Math.PI / 2; 
      
      onLoaded(clonedScene);
    }
  }, [clonedScene, onLoaded]);

  return <primitive object={clonedScene} castShadow receiveShadow />;
};

/* ─── Fallback Primitive Model ────────────────────────────────────────────────── */
const ModelObject = ({ shapeType, customModelUrl, setModelMesh }) => {
  const meshRef = useRef();

  useEffect(() => {
    if (meshRef.current && !customModelUrl) {
      setModelMesh(meshRef.current);
    }
  }, [shapeType, customModelUrl, setModelMesh]);

  const geometry = useMemo(() => {
    switch (shapeType) {
      case "sphere":     return <sphereGeometry     args={[0.7, 32, 32]} />;
      case "cylinder":   return <cylinderGeometry   args={[0.5, 0.5, 1.5, 32]} />;
      case "wing":       return <boxGeometry         args={[2.0, 0.15, 0.8]} />;
      case "blunt":      return <boxGeometry         args={[1.2, 1.0, 1.0]} />;
      case "streamlined":return <coneGeometry        args={[0.5, 2.0, 16]} />;
      default:           return <boxGeometry         args={[1.0, 0.6, 0.8]} />;
    }
  }, [shapeType]);

  if (customModelUrl) {
    return <CustomGLTFModel url={customModelUrl} onLoaded={setModelMesh} />;
  }

  return (
    <mesh castShadow receiveShadow ref={meshRef}>
      {geometry}
      <meshPhysicalMaterial color="#222222" metalness={0.8} roughness={0.2} clearcoat={1.0}/>
    </mesh>
  );
};

/* ─── Isolated Native Flow Streak (Guaranteed Color Trails & Bumper Physics) ─── */
const Particle = ({ seed, windSpeed, modelMesh, platformY }) => {
  const mesh = useRef();
  const [trailColor, setTrailColor] = useState("#00ff66");
  
  const RHO = 1.225; 
  const MU = 1.81e-5; 
  const CAR_LENGTH = 4.0; 
  
  const baseSpeed = windSpeed; 
  const pos   = useRef(new THREE.Vector3(seed.position.x, seed.position.y, seed.position.z));
  const vel   = useRef(new THREE.Vector3(1, seed.velocity.y, seed.velocity.z).normalize());
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const forwardRay = useMemo(() => new THREE.Raycaster(), []);
  
  // Thermodynamic and Restorative Memory 
  const internalState = useRef({
      heat: 0,
      originY: seed.position.y,
      originZ: seed.position.z,
  });

  const baseColor = useMemo(() => new THREE.Color("#00ff66"), []); 

  useFrame((_, delta) => {
    if (!mesh.current) return;
    
    let targetVel = new THREE.Vector3(1, 0, 0);
    let localVelocity = baseSpeed;
    let isTurbulent = false;
    
    // Constant slow thermal decay backwards! (Heat bleeds off over time into the air)
    internalState.current.heat = Math.max(0, internalState.current.heat - delta * 0.5);
    
    if (modelMesh) {
       const box = new THREE.Box3().setFromObject(modelMesh);

       if (pos.current.x >= box.min.x - 2 && pos.current.x <= box.max.x + 2 &&
           pos.current.z >= box.min.z - 1 && pos.current.z <= box.max.z + 1) {
           
           // 1. FORWARD RAYCAST: Scan directly ahead to prevent tunneling into flat vertical grills/bumpers!
           forwardRay.set(pos.current, new THREE.Vector3(1, 0, 0));
           const fHits = forwardRay.intersectObject(modelMesh, true);
           
           if (fHits.length > 0 && fHits[0].distance < 0.4) {
               // We are crashing into a vertical wall. Push radically UP!
               pos.current.y += 4.0 * delta; // Force upward climb
               internalState.current.heat = Math.min(1.0, internalState.current.heat + delta * 25.0); // Spike heat!
               
               const fNormal = fHits[0].face ? fHits[0].face.normal.clone() : new THREE.Vector3(0,1,0); 
               if (fHits[0].object) fNormal.transformDirection(fHits[0].object.matrixWorld).normalize();
               targetVel.copy(new THREE.Vector3(1, 0, 0).projectOnPlane(fNormal).normalize());
               localVelocity = baseSpeed * 0.3; // Stagnation
           } else {
               // 2. DOWNWARD RAYCAST: Safely ride along the hood and roof contours
               raycaster.set(new THREE.Vector3(pos.current.x, box.max.y + 2, pos.current.z), new THREE.Vector3(0, -1, 0));
               const hits = raycaster.intersectObject(modelMesh, true);
               
               if (hits.length > 0) {
                   const trueSurfaceHeight = hits[0].point.y;
                   
                   // Strict Anti-Tunneling Boundary
                   if (pos.current.y < trueSurfaceHeight + 0.05) {
                       pos.current.y = trueSurfaceHeight + 0.05;
                       
                       const dNormal = hits[0].face ? hits[0].face.normal.clone() : new THREE.Vector3(0,1,0); 
                       if (hits[0].object) dNormal.transformDirection(hits[0].object.matrixWorld).normalize();
                       
                       const frontalImpact = Math.max(0, -dNormal.x); 
                       
                       if (frontalImpact > 0.02) {
                           internalState.current.heat = Math.min(1.0, internalState.current.heat + (frontalImpact * delta * 40.0));
                           localVelocity = baseSpeed * 0.4;
                           targetVel.set(1.0, frontalImpact * 3.0, 0); 
                       } else {
                           localVelocity = baseSpeed * 1.4; 
                           targetVel.set(1.5, 0, 0); 
                       }
                   } else {
                       const distanceToSurface = pos.current.y - trueSurfaceHeight;
                       if (distanceToSurface < 0.25) {
                           localVelocity = baseSpeed * 1.2;
                           targetVel.y -= 0.6; 
                       }
                   }
               }
           }
           
           // --- REYNOLDS WAKE EQUATION ---
           if (pos.current.x > box.max.x - 0.2) {
               const reynoldsNumber = (RHO * localVelocity * CAR_LENGTH) / MU;
               if (reynoldsNumber > 8000000) { 
                   isTurbulent = true;
               }
           }
       }
       
       ////////////////////////////////////////////////////////////////////////////
       // POSITIONAL SPRING RESTORATION (Smooth post-car stabilization)
       ////////////////////////////////////////////////////////////////////////////
       if (pos.current.x > box.max.x) {
            const springY = (internalState.current.originY - pos.current.y) * 0.5; 
            const springZ = (internalState.current.originZ - pos.current.z) * 0.5;
            targetVel.set(1, springY, springZ);
       }
    }

    if (isTurbulent) {
        targetVel.set(1, Math.sin(pos.current.x * 5) * 0.3, Math.cos(pos.current.x * 5) * 0.3);
        localVelocity = baseSpeed * 0.8; 
    }

    targetVel.normalize();
    vel.current.lerp(targetVel, delta * 6); 
    pos.current.addScaledVector(vel.current, localVelocity * delta * 0.5);

    // Bounds reset (Loops back to start)
    if (pos.current.x > 8 || pos.current.y > 6 || pos.current.y < platformY || pos.current.z > 3 || pos.current.z < -3) {
      pos.current.set(seed.position.x - Math.random() * 2, seed.position.y, seed.position.z);
      vel.current.set(1, 0, 0);
      internalState.current.originY = seed.position.y;
      internalState.current.originZ = seed.position.z;
      internalState.current.heat = 0;
    }
    
    mesh.current.position.copy(pos.current);
    
    // Rotate the streak to perfectly align with its airflow trajectory!
    if (vel.current.lengthSq() > 0.001) {
        mesh.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel.current.clone().normalize());
    }

    // Color Interpolation Math
    const currentHeatInfo = internalState.current.heat;
    let heatTarget = new THREE.Color("#00ff66");
    if (currentHeatInfo > 0) {
        if (currentHeatInfo < 0.5) {
            heatTarget.lerpColors(new THREE.Color("#00ff66"), new THREE.Color("#ffaa00"), currentHeatInfo * 2);
        } else {
            heatTarget.lerpColors(new THREE.Color("#ffaa00"), new THREE.Color("#ff0000"), (currentHeatInfo - 0.5) * 2);
        }
    }
    
    // Throttle React State Updates for the Trail Component Color to guarantee 100% bug-free visual mutations without crashing!
    const heatHex = "#" + heatTarget.getHexString();
    if (mesh.current.userData.lastHex !== heatHex) {
        mesh.current.userData.lastHex = heatHex;
        setTrailColor(heatHex);
    }
  });

  return (
    <Trail 
      width={0.25} 
      color={trailColor} 
      length={70} 
      decay={1.2} 
      local={false}
      stride={0}
      interval={2}
    >
      <mesh ref={mesh} position={pos.current} visible={false}>
        <meshBasicMaterial color={baseColor.clone()} />
      </mesh>
    </Trail>
  );
};

/* ─── Ribbon Generator Engine (Structured Academic Grid) ───────────────────── */
const CFDRibbonSystem = ({ windSpeed, modelMesh, platformY }) => {
  const localSeeds = useMemo(() => {
     // EXACTLY 6 distinct vertical columns of ribbons, arrayed cleanly
     const seeds = [];
     const zSlices = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]; // 6 distinct organized columns!
     const ySlices = [0.2, 0.5, 0.8]; // Reduced vertical density to 3 tiers per column (18 total ribbons)
     
     zSlices.forEach(z => {
         ySlices.forEach(y => {
             seeds.push({ 
                 position: { x: -8, y: platformY + y, z }, 
                 velocity: { x: 1, y: 0, z: 0 } 
             });
         });
     });
     
     return seeds;
  }, [platformY]);

  return (
    <>
      {localSeeds.map((s, i) => (
         <Particle key={i} seed={s} windSpeed={windSpeed} modelMesh={modelMesh} platformY={platformY} />
      ))}
    </>
  );
};

/* ─── Immersive Wind Tunnel Environment ─────────────────────────────────────── */
const ImmersiveRig = ({ platformY }) => {
  return (
     <>
        <Environment preset="warehouse" background={false} blur={0.8} />
        <spotLight position={[0, 8, 4]} intensity={1.5} angle={0.4} penumbra={1} castShadow />
        <spotLight position={[-4, 4, 0]} intensity={2.0} color="#00ff66" angle={0.2} penumbra={0.8} /> 
        
        <Grid 
           position={[0, platformY, 0]} 
           args={[20, 20]} 
           cellSize={0.5} 
           cellThickness={0.5} 
           cellColor="#444444" 
           sectionSize={2} 
           sectionThickness={1.0} 
           sectionColor="#111111" 
           fadeDistance={15}
           fadeStrength={1}
        />
        <ContactShadows position={[0, platformY + 0.01, 0]} opacity={0.7} scale={10} blur={2} far={4} />
     </>
  );
}

/* ─── Main WindTunnel Component ─────────────────────────────────────────────── */
const WindTunnel = ({ models, simResult, simParams }) => {
  const [modelMesh, setModelMesh] = useState(null);
  const [platformY, setPlatformY] = useState(-1.0); 

  useEffect(() => {
    if (modelMesh) {
      const box = new THREE.Box3().setFromObject(modelMesh);
      setPlatformY(box.min.y);
    }
  }, [modelMesh]);

  const shapeType    = simParams?.shapeType    || "generic";
  const windSpeed    = simParams?.windSpeed || 20; 
  
  const activeModel = models?.find(m => m._id === simParams?.modelId) || simResult?.model;
  const customModelUrl = activeModel ? `http://localhost:5000/uploads/${activeModel.fileName}` : null;

  return (
    <div style={{ width: "100%", height: "100%", background: "radial-gradient(circle at center, #2b2b2b 0%, #0a0a0a 100%)", borderRadius: "0 0 0.375rem 0.375rem", position: "relative" }}>
      
      <div style={{ position:"absolute", top:8, left:12, zIndex:10, pointerEvents:"none" }}>
        <span className="badge bg-dark text-light shadow-sm me-1 border border-secondary">
          <i className="bi bi-wind me-1 text-success"/>{windSpeed} m/s Airspeed
        </span>
      </div>
      <div style={{ position:"absolute", bottom:8, right:12, zIndex:10, pointerEvents:"none", color:"#555", fontSize:11 }}>
        High-Fidelity Studio Environment · Thermodynamics Active
      </div>

      <Canvas shadows camera={{ position: [-5, 1.5, 6], fov: 45 }} style={{ width:"100%", height:"100%" }}>
        <ImmersiveRig platformY={platformY !== null ? platformY : 0} />
        <ModelObject shapeType={shapeType} customModelUrl={customModelUrl} setModelMesh={setModelMesh} />
        <CFDRibbonSystem windSpeed={windSpeed} modelMesh={modelMesh} platformY={platformY} />

        <OrbitControls
          enablePan={true}
          minDistance={3}
          maxDistance={15}
          minPolarAngle={0.0}
          maxPolarAngle={Math.PI / 2 - 0.01} 
          target={[0,0,0]}
        />
      </Canvas>
    </div>
  );
};

export default WindTunnel;
