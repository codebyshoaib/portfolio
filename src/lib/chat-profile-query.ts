/**
 * What the chat client sends the route as `profileData`. Plain string (not
 * defineQuery) so the eval script can import it without pulling in next-sanity.
 */
export const CHAT_PROFILE_QUERY = `{
    "profile": *[_id == "singleton-profile"][0]{
      firstName,
      lastName,
      headline,
      shortBio,
      fullBio,
      email,
      phone,
      location,
      availability,
      socialLinks,
      yearsOfExperience,
      stats
    },
    "experience": *[_type == "experience"] | order(startDate desc){
      _id,
      "jobTitle": position,
      company,
      location,
      startDate,
      endDate,
      current,
      description,
      achievements[],
      technologies[]->{name, category}
    },
    "projects": *[_type == "project"] | order(featured desc, order asc){
      _id,
      title,
      tagline,
      category,
      liveUrl,
      githubUrl,
      technologies[]->{name, category}
    },
    "skills": *[_type == "skill"] | order(name asc){
      _id,
      name,
      category,
      level,
      yearsOfExperience,
      percentage
    },
    "education": *[_type == "education"] | order(endDate desc){
      _id,
      degree,
      "field": fieldOfStudy,
      institution,
      location,
      startDate,
      endDate,
      description,
      gpa
    },
    "decisions": *[_type == "decision" && published == true] | order(date desc){
      _id,
      title,
      summary,
      context,
      "options": optionsConsidered[]{label, summary},
      decision,
      tradeoffs,
      revisitTrigger,
      takeaways
    }
  }`;
