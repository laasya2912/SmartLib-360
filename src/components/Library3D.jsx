
import { useState, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Text } from "@react-three/drei";
import * as THREE from "three";

const branches = [
  "CSE", "AIML", "IT", "ECE",
  "EEE", "Mechanical", "Civil", "Common",
];

const bookColors = [
  "#8E3543", "#A5AD91", "#C49B76",
  "#45566A", "#B77B72", "#D4B98C",
  "#68775D", "#765B50",
];

const bookTitles = {
  CSE: [
    "Data Structures", "Database Systems", "Operating Systems",
    "Computer Networks", "Software Engineering", "Algorithms",
    "Computer Architecture", "Java Programming"
  ],
  AIML: [
    "Artificial Intelligence", "Machine Learning", "Deep Learning",
    "Natural Language Processing", "Data Science", "Neural Networks",
    "Computer Vision", "Python for AI"
  ],
  IT: [
    "Web Development", "Cloud Computing", "Cyber Security",
    "Information Systems", "Full Stack Development", "Internet Technologies"
  ],
  ECE: [
    "Digital Electronics", "Electronic Devices", "Microprocessors",
    "Signal Processing", "Communication Systems", "VLSI Design"
  ],
  EEE: [
    "Power Systems", "Electrical Machines", "Control Systems",
    "Power Electronics", "Circuit Theory"
  ],
  Mechanical: [
    "Engineering Mechanics", "Thermodynamics", "Fluid Mechanics",
    "Manufacturing Technology", "Machine Design"
  ],
  Civil: [
    "Structural Engineering", "Surveying", "Concrete Technology",
    "Geotechnical Engineering", "Transportation Engineering"
  ],
  Common: [
    "Engineering Mathematics", "Engineering Physics",
    "Engineering Chemistry", "Technical Aptitude", "Professional English"
  ],
};

// Sample book information
const bookDetails = {
  "Data Structures": {
    author: "To be updated",
    description: "Learn about arrays, linked lists, stacks, queues, trees and graphs.",
    availability: "Available",
  },
  "Database Systems": {
    author: "To be updated",
    description: "Explore database design, SQL, normalization and database management.",
    availability: "Available",
  },
  "Operating Systems": {
    author: "To be updated",
    description: "Understand processes, memory management, scheduling and operating systems.",
    availability: "Available",
  },
  "Machine Learning": {
    author: "To be updated",
    description: "Explore machine learning algorithms and practical applications.",
    availability: "Available",
  },
  "Artificial Intelligence": {
    author: "To be updated",
    description: "Discover AI concepts, intelligent systems and problem-solving techniques.",
    availability: "Available",
  },
  "Engineering Mathematics": {
    author: "To be updated",
    description: "Study mathematical concepts used in engineering applications.",
    availability: "Available",
  },
};

function Book({ position, height, color, title, onSelect }) {
  return (
    <group position={position}>
      <mesh
        castShadow
        position={[0, height / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(title);
        }}
      >
        <boxGeometry args={[0.19, height, 0.38]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>

      <mesh position={[0, height / 2, 0.196]}>
        <boxGeometry args={[0.13, height * 0.72, 0.008]} />
        <meshStandardMaterial color="#E8D9C4" />
      </mesh>
    </group>
  );
}

function Bookshelf({
  position,
  branch,
  rotation = 0,
  activeBranch,
  onBookSelect,
}) {
  const isActive = activeBranch === branch;
  const shelfY = [1.15, 2.2, 3.25];
  const titles = bookTitles[branch] || bookTitles.Common;

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Back panel */}
      <mesh position={[0, 2.1, -0.27]} castShadow>
        <boxGeometry args={[3.35, 4.15, 0.14]} />
        <meshStandardMaterial color="#65432F" roughness={0.65} />
      </mesh>

      {/* Side panels */}
      {[-1.72, 1.72].map((x) => (
        <mesh key={x} position={[x, 2.1, 0]} castShadow>
          <boxGeometry args={[0.15, 4.3, 0.65]} />
          <meshStandardMaterial color="#533725" />
        </mesh>
      ))}

      {/* Top */}
      <mesh position={[0, 4.22, 0]} castShadow>
        <boxGeometry args={[3.6, 0.18, 0.75]} />
        <meshStandardMaterial color="#704B33" />
      </mesh>

      {/* Shelf boards */}
      {[0.1, ...shelfY, 4.1].map((y) => (
        <mesh key={y} position={[0, y, 0.02]} castShadow>
          <boxGeometry args={[3.55, 0.12, 0.78]} />
          <meshStandardMaterial color="#80583B" roughness={0.5} />
        </mesh>
      ))}

      {/* Department nameplate */}
      <mesh position={[0, 4.42, 0.08]}>
        <boxGeometry args={[1.75, 0.34, 0.08]} />
        <meshStandardMaterial
          color={isActive ? "#8E3543" : "#C49B76"}
        />
      </mesh>

      <Text
        position={[0, 4.42, 0.13]}
        fontSize={0.25}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.6}
      >
        {branch}
      </Text>

      {/* Individual books */}
      {shelfY.map((y, shelfIndex) =>
        Array.from({ length: 13 }).map((_, i) => {
          const height = 0.65 + ((i * 7 + shelfIndex * 3) % 5) * 0.075;
          const x = -1.48 + i * 0.245;

          const bookNumber = shelfIndex * 13 + i;
          const baseTitle = titles[bookNumber % titles.length];
          const edition = Math.floor(bookNumber / titles.length) + 1;
          const title = `${baseTitle} - Volume ${edition}`;

          return (
            <Book
              key={`${shelfIndex}-${i}`}
              position={[x, y + 0.07, 0.2]}
              height={height}
              color={bookColors[(i + shelfIndex * 2) % bookColors.length]}
              title={title}
              onSelect={onBookSelect}
            />
          );
        })
      )}
    </group>
  );
}

function ReadingTable({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[2.6, 0.14, 1.15]} />
        <meshStandardMaterial color="#80583B" />
      </mesh>

      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh
            key={`${x}-${z}`}
            position={[x * 1.05, 0.4, z * 0.4]}
          >
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#533725" />
          </mesh>
        ))
      )}
    </group>
  );
}

function CameraNavigation({ activeBranch }) {
  const { camera } = useThree();
  const controls = useThree((state) => state.controls);

  const targetPosition = useRef(new THREE.Vector3(0, 7, 13));
  const targetLookAt = useRef(new THREE.Vector3(0, 2, 0));
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Keep the initial full-room camera view
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!activeBranch) return;

    const index = branches.indexOf(activeBranch);
    const xPositions = [-5.25, -1.75, 1.75, 5.25];

    const x = xPositions[index % 4];
    const z = index < 4 ? -4.7 : 4.7;

    targetPosition.current.set(x, 5.5, z + 5);
    targetLookAt.current.set(x, 2, z);

  }, [activeBranch]);

  useFrame(() => {
    camera.position.lerp(targetPosition.current, 0.035);

    if (controls) {
      controls.target.lerp(targetLookAt.current, 0.035);
      controls.update();
    }
  });

  return null;
}

function LibraryRoom({ onBookSelect, activeBranch }) {
  const xPositions = [-5.25, -1.75, 1.75, 5.25];

  return (
    <>
      <ambientLight intensity={0.8} />

      <directionalLight
        position={[-5, 9, 6]}
        intensity={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <pointLight position={[0, 5, 0]} intensity={0.7} color="#FFE3B8" />

      {/* Floor */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[15, 0.25, 13]} />
        <meshStandardMaterial color="#D9C9B5" roughness={0.4} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 3.5, -6.5]}>
        <boxGeometry args={[15, 7, 0.2]} />
        <meshStandardMaterial color="#F2E9DF" />
      </mesh>

      {/* Side walls */}
      {[-7.5, 7.5].map((x) => (
        <mesh key={x} position={[x, 3.5, 0]}>
          <boxGeometry args={[0.2, 7, 13]} />
          <meshStandardMaterial color="#E8DCD0" />
        </mesh>
      ))}

      {/* Ceiling */}
      <mesh position={[0, 7, 0]}>
        <boxGeometry args={[15, 0.2, 13]} />
        <meshStandardMaterial color="#F7F1EA" />
      </mesh>

      {/* First four racks */}
      {branches.slice(0, 4).map((branch, i) => (
        <Bookshelf
          key={branch}
          position={[xPositions[i], 0, -4.7]}
          rotation={0}
          branch={branch}
          activeBranch={activeBranch}
          onBookSelect={onBookSelect}
        />
      ))}

      {/* Opposite four racks */}
      {branches.slice(4).map((branch, i) => (
        <Bookshelf
          key={branch}
          position={[xPositions[i], 0, 4.7]}
          rotation={0}
          branch={branch}
          activeBranch={activeBranch}
          onBookSelect={onBookSelect}
        />
      ))}

      {/* Reading area */}
      <ReadingTable position={[-2, 0, 0]} />
      <ReadingTable position={[2, 0, 0]} />

      <ContactShadows
        position={[0, 0.02, 0]}
        opacity={0.25}
        scale={18}
        blur={2}
        far={8}
      />
    </>
  );
}

export default function Library3D() {
  const [selectedBook, setSelectedBook] = useState(null);
 const [activeBranch, setActiveBranch] = useState(null);

  // Remove generated volume suffix to find the base book information
  const selectedBookTitle = selectedBook?.replace(/ - Volume \d+$/, "");

  const selectedBookInfo = selectedBook
    ? bookDetails[selectedBookTitle] || {
        author: "To be updated",
        description: `Explore ${selectedBookTitle} and learn more about this subject and its applications.`,
        availability: "Available",
      }
    : null;

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "690px",
        borderRadius: "20px",
        overflow: "hidden",
        background: "#EDE3D8",
      }}
    >
      {/* Department navigation */}
      <aside
        style={{
          width: "195px",
          flexShrink: 0,
          padding: "22px 15px",
          background: "#FFFAF5",
          borderRight: "1px solid #E8DCD0",
          overflowY: "auto",
        }}
      >
        <p
          style={{
            fontSize: "11px",
            letterSpacing: "2px",
            color: "#8E3543",
            fontWeight: 700,
          }}
        >
          SMARTLIB360
        </p>

        <h3
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "21px",
            color: "#342C2A",
            margin: "12px 0 20px",
          }}
        >
          Departments
        </h3>

        {branches.map((branch) => (
          <button
            key={branch}
            onClick={() => {
              setActiveBranch(branch);
              setSelectedBook(null);
            }}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "14px 12px",
              marginBottom: "6px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              background:
                activeBranch === branch ? "#8E3543" : "transparent",
              color:
                activeBranch === branch ? "#FFFFFF" : "#55443B",
              fontSize: "22px",
              fontWeight: activeBranch === branch ? 700 : 500,
            }}
          >
            {branch}
          </button>
        ))}

        <p
          style={{
            marginTop: "20px",
            fontSize: "14px",
            color: "#8C8178",
            lineHeight: 1.6,
          }}
        >
          Drag to rotate.
          <br />
          Scroll to zoom.
          <br />
          Click a book to explore.
        </p>
      </aside>

      {/* 3D room */}
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        <Canvas
          shadows
          camera={{ position: [0, 7, 13], fov: 48 }}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#EDE3D8"]} />

          <LibraryRoom
            onBookSelect={setSelectedBook}
            activeBranch={activeBranch}
          />

          <CameraNavigation activeBranch={activeBranch} />

          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.06}
            minDistance={6}
            maxDistance={19}
            minPolarAngle={0.3}
            maxPolarAngle={Math.PI - 0.3}
            target={[0, 2, 0]}
          />
        </Canvas>

        {/* Selected book details */}
        {selectedBook && (
          <div
            style={{
              position: "absolute",
              right: "18px",
              bottom: "18px",
              width: "260px",
              padding: "18px",
              borderRadius: "14px",
              background: "rgba(255,250,245,0.97)",
              boxShadow: "0 8px 25px rgba(55,35,25,0.15)",
              zIndex: 5,
            }}
          >
            <button
              onClick={() => setSelectedBook(null)}
              style={{
                float: "right",
                border: "none",
                background: "transparent",
                color: "#8E3543",
                cursor: "pointer",
                fontSize: "20px",
              }}
            >
              ×
            </button>

            <p
              style={{
                fontSize: "10px",
                color: "#8E3543",
                letterSpacing: "1.5px",
                fontWeight: 700,
              }}
            >
              BOOK DETAILS
            </p>

            <h3
              style={{
                fontFamily: "Georgia, serif",
                color: "#342C2A",
                fontSize: "19px",
                margin: "10px 0",
              }}
            >
              {selectedBook}
            </h3>

            <div style={{ marginTop: "14px", lineHeight: 1.7 }}>
              <p style={{ fontSize: "12px", color: "#81756B" }}>
                <strong>Author:</strong> {selectedBookInfo.author}
              </p>

              <p
                style={{
                  fontSize: "12px",
                  color: "#81756B",
                  marginTop: "8px",
                }}
              >
                <strong>Description:</strong>{" "}
                {selectedBookInfo.description}
              </p>

              <p
                style={{
                  fontSize: "12px",
                  color: "#68775D",
                  fontWeight: 600,
                  marginTop: "10px",
                }}
              >
                {selectedBookInfo.availability}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
