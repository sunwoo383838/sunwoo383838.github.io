---
category: project
title: "Police Database Management System"
subtitle: "Korean National Police Agency · Outsourced project"
summary: "An SSO-integrated web service for managing CCTV inventory and privacy-related records. I worked on requirements analysis, database migration, and on-site Linux deployment."
date: 2023-12-01
period: "Jul–Dec 2023"
status: "Outsourced project"
tag: "Database · Backend"
stack: "Java · Spring · MySQL · Linux"
visual: rings
image: ./police-database-management-assets/storyboard.svg
---

**Period:** Jul–Dec 2023  
**My role:** Requirements analysis · Database migration · On-site deployment

The project involved an SSO-integrated web CRUD service for managing CCTV inventory, personal information records, and video information records for the Korean National Police Agency.

*The cover is a public reconstruction of the original storyboard, not a screenshot of the deployed system.*

## Storyboard & requirements

I translated operational requirements into screen-level specifications, including the video record register, date-range search, record editing, and input validation.

![Selected stakeholder questions and clarified requirements, summarized for public disclosure](./police-database-management-assets/requirements.svg)

Through direct Q&A with the responsible staff, I clarified ambiguous requirements around date filtering, editing permissions, and validation rules before implementation.

## Database design & migration

My other main responsibility was migrating legacy police database records into a new MySQL schema. The data model covered organizational and user information, CCTV inventory, and privacy-related records.

![High-level logical data model and migration scope, simplified for public disclosure](./police-database-management-assets/data-model.svg)

## On-site deployment

Due to security restrictions, I visited the police agency in person to install the database and bring up the server. Troubleshooting various Linux issues during this process gave me valuable hands-on experience with real deployment environments, beyond application development.

*Original internal documents, database details, and identifying information are omitted from this public portfolio.*
