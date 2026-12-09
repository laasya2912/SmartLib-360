
import { Link } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import {
  Float,
  ContactShadows,
  Environment,
  Text,
  RoundedBox,
} from "@react-three/drei";
import "./App.css";

function FloatingBook({
  title,
  color,
  position,
  rotation,
  scale = 1,
}) {
  const bookRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!bookRef.current) return;

    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    const targetX = hovered
      ? rotation[0] + pointerY * 0.18
      : rotation[0];

    const targetY = hovered
      ? rotation[1] + pointerX * 0.2
      : rotation[1];

    const targetZ = hovered
      ? rotation[2] - pointerX * 0.12
      : rotation[2];

    bookRef.current.rotation.x +=
      (targetX - bookRef.current.rotation.x) *
      Math.min(1, delta * 5);

    bookRef.current.rotation.y +=
      (targetY - bookRef.current.rotation.y) *
      Math.min(1, delta * 5);

    bookRef.current.rotation.z +=
      (targetZ - bookRef.current.rotation.z) *
      Math.min(1, delta * 5);

    const targetScale = hovered ? scale * 1.08 : scale;

    bookRef.current.scale.x +=
      (targetScale - bookRef.current.scale.x) *
      Math.min(1, delta * 5);

    bookRef.current.scale.y +=
      (targetScale - bookRef.current.scale.y) *
      Math.min(1, delta * 5);

    bookRef.current.scale.z +=
      (targetScale - bookRef.current.scale.z) *
      Math.min(1, delta * 5);
  });

  return (
    <Float
      speed={2}
      rotationIntensity={0.3}
      floatIntensity={0.8}
      floatingRange={[-0.45, 0.45]}
    >
      <group
        ref={bookRef}
        position={position}
        rotation={rotation}
        scale={scale}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Pages */}
        <RoundedBox
          args={[2.05, 0.17, 2.65]}
          radius={0.035}
          smoothness={4}
          position={[0, 0, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#eee5d7"
            roughness={0.9}
          />
        </RoundedBox>

        {/* Back cover */}
        <RoundedBox
          args={[2.18, 0.07, 2.78]}
          radius={0.05}
          smoothness={4}
          position={[0, 0.115, 0]}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            roughness={0.65}
          />
        </RoundedBox>

        {/* Front cover */}
        <RoundedBox
          args={[2.2, 0.075, 2.82]}
          radius={0.055}
          smoothness={4}
          position={[0, -0.115, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={color}
            roughness={0.58}
          />
        </RoundedBox>

        {/* Spine */}
        <RoundedBox
          args={[0.13, 0.29, 2.8]}
          radius={0.035}
          smoothness={4}
          position={[-1.08, 0, 0]}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            roughness={0.5}
          />
        </RoundedBox>

        {/* Gold cover decoration */}
        <mesh
          position={[0, -0.075, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.38, 0.008, 10, 64]} />
          <meshStandardMaterial
            color="#d8bd8a"
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>

        {/* Book title */}
        <Text
          position={[0, -0.074, 0.22]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.23}
          color="#fff0d9"
          anchorX="center"
          anchorY="middle"
          textAlign="center"
          maxWidth={1.8}
        >
          {title}
        </Text>

        {/* Small subtitle */}
        <Text
          position={[0, -0.074, -0.27]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.085}
          color="#f0d8b5"
          anchorX="center"
        >
          SMARTLIB COLLECTION
        </Text>
      </group>
    </Float>
  );
}

function FloatingLibrary() {
  return (
    <>
      <FloatingBook
        title="THE ART OF KNOWLEDGE"
        color="#843b49"
        position={[0, 0, 0]}
        rotation={[-0.15, -0.35, -0.12]}
        scale={0.9}
      />

      <FloatingBook
        title="CREATIVE MINDS"
        color="#a5ad91"
        position={[-1.5, 1.1, -0.8]}
        rotation={[0.1, 0.45, 0.25]}
        scale={0.62}
      />

      <FloatingBook
        title="DESIGN STORIES"
        color="#d69b9d"
        position={[1.55, -0.5, -0.4]}
        rotation={[-0.1, -0.6, 0.18]}
        scale={0.65}
      />

      <FloatingBook
        title="NEW DISCOVERIES"
        color="#b28b65"
        position={[0.2, -1.2, 1]}
        rotation={[0.15, 0.6, -0.2]}
        scale={0.55}
      />
    </>
  );
}

function App() {
  return (
    <main className="hero">
      <nav className="navbar">
        <div className="logo">
          SMARTLIB<span>360</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#library">Library</a>
          <a href="#about">About</a>
        </div>

        <button className="nav-button">
          Explore Library ↗
        </button>
        <Link to="/login" className="nav-button">
  Student Login
</Link>
      </nav>

      <section className="hero-content" id="home">
        <div className="hero-text">
          <p className="eyebrow">
            THE FUTURE OF READING
          </p>

          <h1>
            Where knowledge
            <br />
            comes to <span>life.</span>
          </h1>

          <p className="description">
            Discover a smarter way to explore books,
            find knowledge and experience your library.
          </p>

          <button className="primary-button">
            Discover Books ↗
          </button>

          <div className="hero-caption">
            A NEW DIMENSION OF LEARNING
          </div>
        </div>

        <div className="book-scene">
          <Canvas
            camera={{ position: [5, 4, 8], fov: 42 }}
            shadows
            dpr={[1, 2]}
          >
            <ambientLight intensity={0.9} />

            <directionalLight
              position={[4, 7, 5]}
              intensity={2.2}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />

            <pointLight
              position={[-4, 2, -3]}
              intensity={1.5}
              color="#f2c9ad"
            />

            <pointLight
              position={[3, -2, 2]}
              intensity={0.8}
              color="#dba6a0"
            />

            <FloatingLibrary />

            <ContactShadows
              position={[0, -2.3, 0]}
              opacity={0.3}
              scale={8}
              blur={3}
              far={5}
            />

            <Environment preset="studio" />
          </Canvas>
        </div>
      </section>
    </main>
  );
}

export default App;
