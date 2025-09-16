import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Linkedin, DownloadCloud, ShieldCheck, Cpu, FileText, Phone, ChevronLeft, ChevronRight, X, Briefcase, GitFork, GitPullRequest, Cloud, Monitor, Scan, TerminalSquare, Shield, Lock, File, Code, Laptop, User } from "lucide-react";
import "./styles.css";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const listItemVariants = {
  hidden: { opacity: 0, y: 5 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.8 }
};

const GlitchText = ({ text }) => {
  const [isGlitching, setIsGlitching] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsGlitching(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className={isGlitching ? "glitch-text" : ""}>
      {text}
    </span>
  );
};

export default function App() {
  const typewriterFullText = "Cybersecurity Professional • SOC Analyst • Penetration Testing";
  const [typewriterText, setTypewriterText] = useState("");
  const [followers, setFollowers] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    let i = 0;
    const typing = setInterval(() => {
      if (i < typewriterFullText.length) {
        setTypewriterText(typewriterFullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typing);
      }
    }, 50);
    return () => clearInterval(typing);
  }, [typewriterFullText]);

  useEffect(() => {
    const endFollowers = 700;
    const duration = 2000;
    let start = null;

    const animateCount = (timestamp) => {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const value = Math.min(progress / duration, 1) * endFollowers;
      setFollowers(Math.floor(value));
      if (progress < duration) {
        requestAnimationFrame(animateCount);
      }
    };
    requestAnimationFrame(animateCount);
  }, []);

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setModalOpen(true);
    setCurrentImageIndex(0);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedProject(null);
  };

  const handleNext = () => {
    if (selectedProject) {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % selectedProject.images.length);
    }
  };

  const handlePrev = () => {
    if (selectedProject) {
      setCurrentImageIndex((prevIndex) =>
        (prevIndex - 1 + selectedProject.images.length) % selectedProject.images.length
      );
    }
  };

  const projects = [
    {
      title: "Firewall + WAF Hardening (Kali Linux)",
      subtitle: "Developed layered host and web app defenses for enhanced security.",
      bullets: [
        "Configured UFW + iptables with a default-deny policy to secure host systems.",
        "Deployed ModSecurity with the OWASP Core Rule Set (CRS) to block common web attacks like SQLi, XSS, and LFI.",
        "Implemented IPv6 hardening and centralized audit logging to improve system visibility and compliance."
      ],
      images: [
        { src: "/firewall1.jpg", alt: "Terminal output showing ModSecurity configuration." },
        { src: "/firewall2.jpg", alt: "Terminal output showing iptables and UFW rules." },
        { src: "/firewall3.jpg", alt: "Terminal output showing UFW status and logging levels." }
      ],
      date: "Aug 2025 – Present",
    },
    {
      title: "Suricata-Driven SIEM",
      subtitle: "Engineered a lightweight SIEM solution for real-time network threat detection.",
      bullets: [
        "Developed custom Suricata rules to detect port scans, SQL injection, and DoS attempts.",
        "Integrated Suricata into a SIEM pipeline, enabling real-time alerting via email and log correlation.",
        "Improved detection coverage by simulating real-world attack scenarios to validate rule efficacy."
      ],
      images: [
        { src: "/suricata1.jpg", alt: "Email alert from a Suricata rule." },
        { src: "/suricata2.jpg", alt: "Terminal logs showing real-time alerts." },
        { src: "/suricata3.jpg", alt: "SIEM dashboard showing Suricata events." }
      ],
      date: "2025",
    },
    {
      title: "End-to-End Encryption System with Digital Signature",
      subtitle: "Implemented a secure messaging protocol to ensure data confidentiality and integrity.",
      bullets: [
        "Utilized asymmetric encryption with digital signatures to ensure confidentiality, authentication, and integrity of communications.",
        "Developed a workflow for key generation, message signing, and verification using OpenSSL commands.",
        "Successfully demonstrated end-to-end secure message transfer between two virtual environments."
      ],
      images: [
        { src: "/end1.jpg", alt: "Terminal output showing creation of directories." },
        { src: "/end2.jpg", alt: "Terminal output showing creation of AES key and RSA key." },
        { src: "/end3.jpg", alt: "Terminal output showing encryption of message and symmetric key." },
        { src: "/end4.jpg", alt: "Terminal output showing signing and transferring of keys and files." },
        { src: "/end5.jpg", alt: "Terminal output showing decryption and viewing of the message." }
      ],
      date: "2024",
    },
    {
      title: "Intrusion Detection with Wireshark",
      subtitle: "Conducted network forensics and traffic analysis to identify suspicious activity.",
      bullets: [
        "Captured and analyzed network packets using Wireshark to detect suspicious activity, anomalies, and Indicators of Compromise (IOCs).",
        "Developed a Python script with the `pyshark` library to programmatically inspect network traffic for specific protocols and host information.",
        "Demonstrated the ability to identify and alert on HTTP, HTTPS, and other protocol-based threats in a simulated environment."
      ],
      images: [
        { src: "/WS1.jpg", alt: "Python code to import libraries for Wireshark analysis." },
        { src: "/WS2.jpg", alt: "Python code to capture packets and define the stop function." },
        { src: "/WS3.jpg", alt: "Python code to check for HTTP and HTTPS traffic." }
      ],
      date: "2023–2024",
    },
    {
      title: "Face Recognition Attendance System",
      subtitle: "Automated attendance using Python and OpenCV for efficient tracking.",
      bullets: [
        "Designed and implemented a real-time face recognition system using Python, OpenCV, and deep learning models.",
        "Developed a robust system for creating a dataset, training a facial recognition model, and logging attendance automatically.",
        "Achieved an accuracy of 95% in a controlled environment, demonstrating expertise in computer vision and machine learning."
      ],
      images: [
        { src: "/f1.jpg", alt: "Image showing face recognition setup." },
        { src: "/f2.jpg", alt: "Code for importing libraries." },
        { src: "/f3.jpg", alt: "Code for dataset creation." },
        { src: "/f4.jpg", alt: "Code for training the model." },
        { src: "/f5.jpg", alt: "Code for recognizing faces." },
        { src: "/f6.jpg", alt: "Image of face being detected." },
        { src: "/f7.jpg", alt: "Code for attendance logging." },
        { src: "/f8.jpg", alt: "Sample output of the attendance log." },
        { src: "/f9.jpg", alt: "Code for real-time recognition." },
        { src: "/f10.jpg", alt: "Image of real-time face detection." },
        { src: "/f11.jpg", alt: "Output showing user recognition." },
        { src: "/f12.png", alt: "Sample attendance sheet output." },
        { src: "/f13.jpg", alt: "Another sample output of the attendance system." }
      ],
      date: "2023",
    },
  ];

  const certificationsImages = [
    { src: "/1.jpg", alt: "Ashtaksha Labs Certificate of Internship" },
    { src: "/2.jpg", alt: "TryHackMe Cyber Security 101 Certificate" },
    { src: "/3.jpg", alt: "TryHackMe Pre Security Learning Path Certificate" },
    { src: "/4.png", alt: "EC-Council SQL Injection Attacks Certificate" },
    { src: "/5.jpg", alt: "Deloitte Cyber Job Simulation Certificate" },
    { src: "/6.jpg", alt: "Udemy OSINT in 90 minutes Certificate" },
    { src: "/7.jpg", alt: "Cognitive Class Machine Learning with Python Certificate" },
    { src: "/8.jpg", alt: "Cognitive Class Python 101 for Data Science Certificate" },
    { src: "/9.jpg", alt: "Cisco Networking Academy Introduction to Cybersecurity Certificate" },
    { src: "/10.jpg", alt: "Google Analytics Certification" },
  ];

  const skills = [
    {
      category: "Security Tools & Platforms",
      items: ["Kali Linux", "Suricata", "Wireshark", "Splunk", "CFF Explorer", "Process Explorer", "ModSecurity", "UFW", "Iptables"]
    },
    {
      category: "Programming & Scripting",
      items: ["Python", "SQL", "Bash"]
    },
    {
      category: "Cybersecurity Focus Areas",
      items: ["SOC Monitoring", "IDS/IPS", "SIEM", "Incident Response", "Threat Detection", "VAPT", "OSINT"]
    },
    {
      category: "Soft Skills",
      items: ["Problem-Solving", "Team Collaboration", "Documentation", "Communication"]
    },
  ];

  const education = [
    {
      institution: "HMS Institute of Technology",
      degree: "B.E in CSE",
      date: "Sep 2022 - May 2025"
    },
    {
      institution: "Al-Kabir Polytechnic",
      degree: "Diploma in ECE",
      date: "Nov 2019 - Aug 2022"
    },
    {
      institution: "Sri Agrasen School",
      degree: "Matriculation",
      date: "Apr 2019 - Apr 2022"
    },
  ];

  const certifications = [
    "Certified Ethical Hacker (CEH) - In Progress (Expected Sept 2025)",
    "TryHackMe - Pre Security, Cyber Security 101",
    "Cisco Networking Academy - Introduction to Cybersecurity",
    "Deloitte Cyber Job Simulation (Forage) - SOC monitoring, SIEM, Incident Response",
    "ANZ Cyber Security Management Simulation (Forage) - Threat Detection & SOC Operations",
  ];

  const atsKeywords = [
      "SOC Monitoring", "IDS/IPS", "SIEM", "Incident Response", "Threat Detection",
      "VAPT", "OSINT", "Python", "Kali Linux", "Splunk", "Suricata", "Wireshark",
      "Network Forensics", "Malware Analysis", "Cybersecurity", "Penetration Testing"
  ];
  
  return (
    <div className="portfolio-container">
      <div className="content-wrapper">
        <motion.header
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="header-section"
        >
          <div className="header-info">
            <motion.h1
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="title"
            >
              <GlitchText text="Zeeshan Alam" />
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="subtitle typewriter"
            >
              {typewriterText}
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="contact-info"
            >
              <span className="contact-item">
                <Mail size={16} className="icon" />
                <a href="mailto:zalam5577@gmail.com" className="link">zalam5577@gmail.com</a>
              </span>
              <span className="contact-item">
                <Phone size={16} className="icon" />
                <a href="tel:+919234193845" className="link">+91 9234193845</a>
              </span>
              <span className="contact-item">
                <Linkedin size={16} className="icon" />
                <a href="https://www.linkedin.com/in/zeeshanalam21" target="_blank" rel="noreferrer" className="link">linkedin.com/in/zeeshanalam21</a>
              </span>
              <span className="location-tag">📍 Bengaluru, India</span>
            </motion.div>
          </div>
          <div className="cta-buttons">
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              href="/Zeeshan%20Alam.pdf"
              download
              className="download-button"
            >
              <DownloadCloud size={16} />
              Download Resume
            </motion.a>
          </div>
        </motion.header>

        {/* MAIN */}
        <main className="main-content">
          <motion.section
            className="left-column"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card about-card">
              <h3 className="card-title-icon"><ShieldCheck size={18} /> Professional Summary</h3>
              <p className="card-text">Cybersecurity professional skilled in SOC operations, IDS/IPS deployment, and real-time threat detection using Suricata, Splunk, and Wireshark. Experienced in penetration testing, malware analysis, and network monitoring. Seeking to leverage hands-on expertise in security operations and incident response to strengthen organizational defense systems.</p>
            </motion.div>

            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card skills-card">
              <h3 className="card-title-icon"><Cpu size={18} /> Skills</h3>
              {skills.map((category, index) => (
                <div key={index} className="skill-category">
                  <h4 className="skill-category-title">{category.category}</h4>
                  <div className="skills-grid">
                    {category.items.map((s) => (
                      <motion.span key={s} whileHover={{ scale: 1.1 }} className="skill-tag">{s}</motion.span>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card education-card">
              <h3 className="card-title-icon"><FileText size={18} /> Education</h3>
              <div className="education-list">
                {education.map((edu, idx) => (
                  <motion.div key={idx} variants={listItemVariants} initial="hidden" animate="show" className="education-item">
                    <strong>{edu.institution}</strong>
                    <div className="education-degree">{edu.degree} ({edu.date})</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card certifications-card" onClick={() => handleProjectClick({ title: "Certifications & Training", subtitle: "A collection of my cybersecurity certificates.", images: certificationsImages })}>
              <h3 className="card-title-icon"><FileText size={18} /> Certifications & Training</h3>
                <motion.ul variants={containerVariants} initial="hidden" animate="show" className="item-bullets">
                  {certifications.map((cert, idx) => (
                    <motion.li key={idx} variants={listItemVariants}>{cert}</motion.li>
                  ))}
                </motion.ul>
            </motion.div>

            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card achievements-card">
              <div>
                <h3 className="achievement-title">Achievements & Activity</h3>
                <motion.ul variants={containerVariants} initial="hidden" animate="show" className="item-bullets">
                  <motion.li variants={listItemVariants}>Built a cybersecurity-focused LinkedIn presence with <span className="stat-counter">{followers}</span>+ followers, driving 15k+ views across technical insights and project demos.</motion.li>
                  <motion.li variants={listItemVariants}>Recognized for completing Deloitte & ANZ cybersecurity job simulations, demonstrating SOC & SIEM skills.</motion.li>
                  <motion.li variants={listItemVariants}>Published technical write-ups on OSINT, Suricata, and penetration testing — increasing professional visibility in the domain.</motion.li>
                </motion.ul>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} initial="hidden" animate="show" className="card ats-card">
              <h3 className="card-title-icon"><Cpu size={18} /> ATS Keywords</h3>
              <div className="ats-keywords-grid">
                {atsKeywords.map((keyword, index) => (
                  <motion.span 
                    key={index} 
                    className="ats-keyword-tag" 
                    whileHover={{ scale: 1.1 }}
                  >
                    {keyword}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.section>

          <motion.section
            className="right-column"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="card experience-card">
              <h3 className="section-title">Experience</h3>
              <motion.div className="experience-list">
                <motion.div variants={itemVariants} className="experience-item">
                  <div className="item-header">
                    <div>
                      <strong className="item-title">Cyber Security Intern - Ashtaksha Labs</strong>
                      <div className="item-subtitle">Mar 2025 - May 2025</div>
                    </div>
                  </div>
                  <motion.ul variants={containerVariants} initial="hidden" animate="show" className="item-bullets">
                    <motion.li variants={listItemVariants}>Implemented IDS/IPS using Suricata for real-time monitoring, reducing incident triage time by 30%.</motion.li>
                    <motion.li variants={listItemVariants}>Performed threat detection and log analysis in Splunk to identify and classify security events.</motion.li>
                    <motion.li variants={listItemVariants}>Conducted penetration testing on vulnerable systems with Kali Linux, identifying key weaknesses and providing remediation recommendations.</motion.li>
                    <motion.li variants={listItemVariants}>Performed malware analysis using CFF Explorer and system monitoring with Process Explorer to understand threat behavior.</motion.li>
                  </motion.ul>
                </motion.div>
                <motion.div variants={itemVariants} className="experience-item">
                  <div className="item-header">
                    <div>
                      <strong className="item-title">Research & Analysis - CSIR-NML</strong>
                      <div className="item-subtitle">Oct 2021 - Nov 2021</div>
                    </div>
                  </div>
                  <p className="item-text">Contributed to a research project on E-waste management and upcycling, focusing on data analysis and technical documentation.</p>
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.div variants={containerVariants} initial="hidden" animate="show" className="card projects-card">
              <h3 className="section-title">Projects</h3>
              <div className="projects-grid">
                {projects.map((p, idx) => (
                  <motion.div
                    key={p.title}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02, rotateY: 5, rotateX: 5 }}
                    className="project-item"
                    onClick={() => p.images && handleProjectClick(p)}
                  >
                    <div className="project-details">
                      <div className="item-header">
                        <div>
                          <h4 className="project-title">{p.title}</h4>
                          <div className="project-subtitle">{p.subtitle}</div>
                        </div>
                      </div>
                      {p.bullets.length > 0 && (
                        <motion.ul variants={containerVariants} initial="hidden" animate="show" className="item-bullets">
                          {p.bullets.map((b, i) => <motion.li key={i} variants={listItemVariants}>{b}</motion.li>)}
                        </motion.ul>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.section>
        </main>

        <footer className="footer-section">
          <div className="footer-copyright">© {new Date().getFullYear()} Zeeshan Alam • Cybersecurity Enthusiast</div>
          <div className="footer-links">
            <a href="mailto:zalam5577@gmail.com" className="footer-link"><Mail size={16} /> Email</a>
            <a href="tel:+919234193845" className="footer-link"><Phone size={16} /> Call</a>
            <a href="https://www.linkedin.com/in/zeeshanalam21" target="_blank" rel="noreferrer" className="footer-link"><Linkedin size={16} /> LinkedIn</a>
          </div>
        </footer>
      </div>
      
      {/* Animated Modals */}
      <AnimatePresence>
        {modalOpen && selectedProject && (
          <motion.div
            className="modal-backdrop"
            onClick={closeModal}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <button className="modal-close-btn" onClick={closeModal}>
                <X size={24} />
              </button>
              <h4 className="modal-title">{selectedProject.title}</h4>
              <p className="modal-subtitle">{selectedProject.subtitle}</p>
              
              <div className="modal-image-container">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={selectedProject.images[currentImageIndex].src}
                    src={selectedProject.images[currentImageIndex].src}
                    alt={selectedProject.images[currentImageIndex].alt}
                    className="modal-image"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </AnimatePresence>
                
                {selectedProject.images.length > 1 && (
                  <>
                    <button className="modal-nav-btn prev" onClick={handlePrev}>
                      <ChevronLeft size={30} />
                    </button>
                    <button className="modal-nav-btn next" onClick={handleNext}>
                      <ChevronRight size={30} />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}