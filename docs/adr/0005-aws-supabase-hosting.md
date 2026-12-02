# ADR 0005: AWS application hosting with Supabase services

## Status

Accepted

## Decision

Use Supabase for Postgres and photo storage, and AWS Amplify Hosting for the Next.js application as the simplest AWS-managed option.

## Consequences and setup

The project needs a connected source repository, Amplify build settings, environment variables/secrets, separate preview and production branches/configuration, custom domain/DNS, and monitoring. Supabase environments, storage policies, and database credentials must be separated from Amplify environments.
