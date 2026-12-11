<!--
Sync Impact Report
- Version change: Unversioned scaffold → 1.0.0 (initial ratification)
- Modified principles: Scaffold placeholders replaced with the following principles.
  - I. Type Safety
  - II. Accessible Interfaces
  - III. Simple, Composable Architecture
  - IV. Automated Tests for Critical Behavior
  - V. Verifiable Acceptance Criteria
- Added sections: Quality Gates and Architecture Review.
- Removed sections: None.
- Follow-up TODOs: None.
-->

# Profile Card Constitution

## Core Principles

### I. Type Safety

All application code MUST be covered by static type checking. Public interfaces
and shared data models MUST have explicit types. External inputs MUST be
validated before being used as typed data.

### II. Accessible Interfaces

All user interfaces MUST conform to WCAG 2.2 Level AA. For every interface
change, the author MUST verify the applicable success criteria and record the
results before marking the feature complete.

### III. Simple, Composable Architecture

Changes MUST use focused modules and components with clear interfaces so they
can be composed and maintained independently. New abstractions and dependencies
MUST address a documented feature or maintenance need that existing code or
platform capabilities cannot adequately meet.

### IV. Automated Tests for Critical Behavior

Critical user behavior MUST be covered by automated tests that verify observable
outcomes. Features that introduce or change critical behavior MUST add or update
the corresponding tests.

### V. Verifiable Acceptance Criteria

Every feature MUST define explicit, verifiable acceptance criteria in its
specification before implementation begins. Each criterion MUST state an
observable outcome and how to verify it. All criteria MUST be met before the
feature is marked complete.

## Quality Gates

Type checking, linting, automated tests, and all required builds MUST pass for
the revision being marked complete. The feature owner MUST record the results
before marking the feature complete.

## Architecture Review

A human MUST review significant architectural decisions before implementation
begins. This includes changes to application boundaries, shared data contracts,
or core dependencies. The decision record MUST capture the proposal, its
rationale, and the review outcome.

## Governance

This constitution governs feature specification, implementation, and review.
Feature reviewers MUST verify compliance with the applicable principles and
quality gates before completion.

An amendment MUST document the proposed change, its rationale, and its effect on
existing work. A project maintainer MUST approve it before it takes effect.
Use a major version for incompatible changes or removals, a minor version for
new principles or materially expanded rules, and a patch version for
clarifications that preserve existing obligations. Update the last amended date
when an amendment takes effect.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
