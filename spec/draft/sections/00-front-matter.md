---
title: MCP Description Specification
version: 0.9.1
status: Community working draft 1
draft-iteration: 1
snapshot-tag: v0.9.1-draft.1
released: false
baseline: 0.9.0
date: 2026-12-12
---

# MCP Description Specification

**Version**: 0.9.1 (community working draft 1; `v0.9.1-draft.1`)

**Status**: Community working draft 1 — not released

**Baseline**: v0.9.0

**Date**: 2026-12-12

## Abstract

This specification defines the **MCP Description** format. It is a portable, machine-readable document that describes the durable, externally relevant surface of a [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server.

An MCP Description declares the MCP protocol versions it covers, instructions, transports, security requirements, and capabilities. It also describes tools, resources, resource templates, prompts, and metadata.

It enables offline discovery and documentation generation. It also supports description validation, change analysis, testing, governance, and [interoperable tooling](../../implementations.md) across the MCP ecosystem.

## Status of This Document

This document is Community Working Draft 1 of MCP Description 0.9.1, prepared for the prospective tag `v0.9.1-draft.1`. It is not yet tagged or published and may change before release. MCP Description 0.9.0 remains the current stable release.

The draft starts from 0.9.0 and aims to preserve validity of 0.9.0 documents when their version and, if present, schema identity are updated. More precise semantics may change the interpretation of some documents; compatibility must be assessed as changes are implemented. Unchanged 0.9.0 documents continue to use the 0.9.0 schema.

Proposals implemented in this draft are listed in [`PROPOSALS.md`](../PROPOSALS.md); the baseline's proposals are recorded in [`../0.9.0/PROPOSALS.md`](../../0.9.0/PROPOSALS.md). The review-stage [primitive list presence proposal](https://github.com/mcpdesc/mcpdesc-specification/pull/127) is implemented in this draft but not yet accepted. The [primitive collection attributes proposal](https://github.com/mcpdesc/mcpdesc-specification/pull/125) remains under review and is not yet implemented.
