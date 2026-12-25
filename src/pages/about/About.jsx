import React from 'react';
import AboutSection from './Components/AboutHero';
import MeetOurTeam from './Components/MeetOurTeam';
import AboutContent from './Components/AboutContent';
import MissionVision from './Components/vision';

function About() {
  return (
    <div>

      {/* Page Sections */}
      <AboutSection />
      <MissionVision />
      <MeetOurTeam />
      <AboutContent />
    </div>
  );
}

export default About;
