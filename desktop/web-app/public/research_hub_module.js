var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var require_tmp_research_hub_entry = __commonJS({
  "_tmp_research_hub_entry.jsx"(exports, module) {
    (function(root, factory) {
      var api = factory();
      if (typeof module === "object" && module && module.exports) module.exports = api;
      if (root && (typeof root === "object" || typeof root === "function")) {
        try {
          root.AlloFlowResearchEvidenceGraph = api;
        } catch (_) {
        }
      }
    })(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : null, function() {
      "use strict";
      var VERSION = "1.1.0";
      var SCHEMA_VERSION = 2;
      var MAX_COLLECTION_ITEMS = 3e3;
      var MAX_PORTABLE_NODES = 2e4;
      var RELATION_TYPES = Object.freeze(["supports", "complicates", "contradicts", "contextualizes", "derivedFrom", "requiresWarrant", "frames"]);
      var ARGUMENT_RELATIONS = Object.freeze(["supports", "complicates", "contradicts", "contextualizes"]);
      var EVIDENCE_TYPES = Object.freeze(["source", "evidence", "tool_artifact", "annotation", "test_result", "model"]);
      var CLAIM_TYPES = Object.freeze(["claim", "humanities_position", "design_claim"]);
      function safeStr(value) {
        if (value == null || typeof value === "symbol") return "";
        if (typeof value === "string") return value;
        if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
        if (typeof value === "boolean") return String(value);
        try {
          return String(value);
        } catch (_) {
          return "";
        }
      }
      function list(value) {
        return Array.isArray(value) ? value.slice(0, MAX_COLLECTION_ITEMS) : [];
      }
      function clip(value, limit) {
        return safeStr(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit || 1200);
      }
      function safeUrl(value, limit) {
        var s = clip(value, limit || 500);
        if (!s || /^[\s]*\/\//.test(s) || s.indexOf("\\") !== -1) return "";
        try {
          var parsed = new URL(s);
          if ((parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password) {
            return parsed.href.slice(0, limit || 500);
          }
          return "";
        } catch (_) {
          return "";
        }
      }
      function redact(value, limit) {
        return clip(value, limit || 1600).replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email omitted]").replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[identifier omitted]").replace(/(^|[^\w])(?:\+?1[-.\s]?)?(?:\(\d{3}\)[-.\s]?|\d{3}[-.\s])\d{3}[-.\s]\d{4}\b/g, "$1[phone omitted]").replace(/\b[ACGTUN]{40,}\b/gi, "[nucleic-acid sequence omitted]").replace(/\b[ACDEFGHIKLMNPQRSTVWY]{40,}\b/gi, "[protein sequence omitted]");
      }
      function hash(value) {
        var input = safeStr(value);
        var out = 2166136261;
        for (var i = 0; i < input.length; i++) {
          out ^= input.charCodeAt(i);
          out = Math.imul(out, 16777619);
        }
        return (out >>> 0).toString(16).padStart(8, "0");
      }
      function safeJsonStringify(value) {
        try {
          return JSON.stringify(value);
        } catch (_) {
          var seen = typeof Set === "function" ? /* @__PURE__ */ new Set() : null;
          try {
            return JSON.stringify(value, function(_key, val) {
              if (typeof val === "bigint") return String(val);
              if (val && typeof val === "object") {
                if (seen) {
                  if (seen.has(val)) return "[circular]";
                  seen.add(val);
                }
              }
              return val;
            });
          } catch (__) {
            return "";
          }
        }
      }
      function identifier(prefix, raw, fallback) {
        var existing = clip(raw && raw.id, 160);
        return prefix + ":" + (existing || hash(fallback || safeJsonStringify(raw || {})));
      }
      function exportTimestamp(journal) {
        return timestamp(journal && (journal.updatedAt || journal.createdAt)) || "1970-01-01T00:00:00.000Z";
      }
      function recordRef(collection, raw, fallbackId) {
        return { collection, id: clip(raw && raw.id, 160) || clip(fallbackId, 160) };
      }
      function timestamp(value) {
        if (value == null) return "";
        if (typeof value === "number" && !Number.isFinite(value)) return "";
        if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) return "";
        var date = new Date(value);
        return Number.isNaN(date.getTime()) ? "" : date.toISOString();
      }
      var RELATION_MAP = Object.assign(/* @__PURE__ */ Object.create(null), {
        supports: "supports",
        support: "supports",
        corroborates: "supports",
        complicates: "complicates",
        complicate: "complicates",
        challenges: "complicates",
        challenge: "complicates",
        contradicts: "contradicts",
        contradict: "contradicts",
        refutes: "contradicts",
        contextualizes: "contextualizes",
        context: "contextualizes",
        providescontext: "contextualizes",
        derivedfrom: "derivedFrom",
        requireswarrant: "requiresWarrant",
        frames: "frames"
      });
      function relation(value, fallback) {
        var normalized = clip(value, 40).replace(/[\s_-]+/g, "").toLowerCase();
        return RELATION_MAP[normalized] || fallback || "supports";
      }
      function nodeLabel(raw, fallback) {
        return redact(raw && (raw.title || raw.label || raw.name || raw.text || raw.citation || raw.summary || raw.observationText), 180) || fallback;
      }
      function buildEvidenceGraph(journal) {
        var j = journal && typeof journal === "object" && !Array.isArray(journal) ? journal : {};
        var nodes = [];
        var edges = [];
        var byId = /* @__PURE__ */ Object.create(null);
        var edgeById = /* @__PURE__ */ Object.create(null);
        var aliases = /* @__PURE__ */ Object.create(null);
        var integrityIssues = [];
        function addNode(node, rawAliases) {
          if (!node || typeof node.id !== "string" || !node.id) return null;
          if (byId[node.id]) {
            integrityIssues.push({ severity: "action", code: "duplicate_graph_id", nodeId: node.id, message: "More than one portfolio record resolves to " + node.id + ". Assign unique record IDs before relying on this graph." });
            integrityIssues.push({ severity: "action", code: "ambiguous_graph_reference", reference: node.id, message: "The duplicated record ID " + node.id + " is ambiguous and cannot safely identify one record." });
            return byId[node.id];
          }
          node.label = redact(node.label, 180) || "Untitled " + node.type;
          node.description = redact(node.description, 1600);
          nodes.push(node);
          byId[node.id] = node;
          [node.id].concat(rawAliases || []).filter(Boolean).forEach(function(alias) {
            var key = safeStr(alias);
            if (!key) return;
            if (aliases[key] && aliases[key] !== node.id) {
              integrityIssues.push({ severity: "action", code: "ambiguous_graph_reference", reference: key, message: 'The reference "' + redact(key, 120) + '" matches more than one graph node.' });
              aliases[key] = null;
            } else if (aliases[key] !== null) aliases[key] = node.id;
          });
          return node;
        }
        function resolve(value) {
          if (value && typeof value === "object") value = value.id || value.claimId || value.text;
          var key = safeStr(value);
          if (!key) return null;
          if (aliases[key]) return aliases[key];
          if (Object.prototype.hasOwnProperty.call(aliases, key) && aliases[key] === null) return null;
          var normalized = clip(key, 500).toLowerCase();
          if (!normalized) return null;
          var matches = nodes.filter(function(node) {
            return clip(node.label, 500).toLowerCase() === normalized || clip(node.description, 500).toLowerCase() === normalized;
          });
          if (matches.length > 1) {
            integrityIssues.push({ severity: "action", code: "ambiguous_graph_reference", reference: key, message: 'The text reference "' + redact(key, 120) + '" is ambiguous. Link records by ID instead.' });
            return null;
          }
          return matches[0] && matches[0].id;
        }
        function addEdge(from, type, to, details) {
          var fromId = resolve(from) || from;
          var toId = resolve(to) || to;
          var info = details || {};
          if (typeof fromId !== "string" || typeof toId !== "string" || !byId[fromId] || !byId[toId]) {
            integrityIssues.push({
              severity: "action",
              code: "dangling_graph_reference",
              reference: redact(typeof fromId !== "string" || !byId[fromId] ? from : to, 180),
              declaredBy: clip(info.declaredBy, 160),
              message: "A relationship from " + (clip(info.declaredBy, 160) || "the portfolio") + " points to a missing or ambiguous record."
            });
            return null;
          }
          if (fromId === toId) {
            integrityIssues.push({ severity: "action", code: "self_graph_reference", nodeId: fromId, declaredBy: clip(info.declaredBy, 160), message: "A graph relationship cannot point a record to itself." });
            return null;
          }
          var edgeType = relation(type, type);
          if (RELATION_TYPES.indexOf(edgeType) === -1) return null;
          var edge = {
            id: "edge:" + hash([fromId, edgeType, toId, clip(info.warrant, 800), clip(info.declaredBy, 120)].join("|")),
            from: fromId,
            type: edgeType,
            to: toId,
            warrant: redact(info.warrant, 900),
            qualifier: redact(info.qualifier, 500),
            rebuttal: redact(info.rebuttal, 700),
            declaredBy: clip(info.declaredBy, 160)
          };
          if (!edgeById[edge.id]) {
            edgeById[edge.id] = edge;
            edges.push(edge);
          }
          return edge;
        }
        var question = null;
        if (clip(j.questionTitle, 240)) {
          question = addNode({
            id: "question:" + hash(j.questionTitle),
            type: "question",
            discipline: "cross-disciplinary",
            label: redact(j.questionTitle, 240),
            description: "",
            provenance: { methodPackId: j.activeMethodPack || null, inquiryEpisodeId: j.activeInquiryEpisodeId || null }
          });
        }
        var claimNodes = [];
        list(j.claims).forEach(function(claim) {
          var id = identifier("claim", claim, claim && claim.text);
          claimNodes.push(addNode({
            id,
            type: "claim",
            discipline: "scientific",
            record: recordRef("claims", claim, claim && claim.text),
            label: nodeLabel(claim, "Scientific claim"),
            description: redact(claim && (claim.warrantText || claim.calibrationResponse), 1200),
            createdAt: timestamp(claim && (claim.ts || claim.createdAt)),
            provenance: { methodPackId: claim && claim.methodPackId || null, inquiryEpisodeId: claim && claim.inquiryEpisodeId || null }
          }, [claim && claim.id, claim && claim.text]));
        });
        if (j.humanitiesPosition && clip(j.humanitiesPosition.text, 1200)) {
          claimNodes.push(addNode({
            id: identifier("position", j.humanitiesPosition, j.humanitiesPosition.text),
            type: "humanities_position",
            discipline: "humanities",
            record: recordRef("humanitiesPosition", j.humanitiesPosition, "humanitiesPosition"),
            label: nodeLabel(j.humanitiesPosition, "Humanities position"),
            description: redact(j.humanitiesPosition.whatThisClaimDoesNotSpeakTo || j.humanitiesPosition.positionalityLinkText, 1200),
            createdAt: timestamp(j.humanitiesPosition.ts),
            provenance: { methodPackId: j.humanitiesPosition.methodPackId || j.activeMethodPack || null, inquiryEpisodeId: j.humanitiesPosition.inquiryEpisodeId || j.activeInquiryEpisodeId || null }
          }, [j.humanitiesPosition.id, j.humanitiesPosition.text, "humanitiesPosition"]));
        }
        list(j.designClaims).forEach(function(claim) {
          claimNodes.push(addNode({
            id: identifier("design-claim", claim, claim && claim.text),
            type: "design_claim",
            discipline: "engineering",
            record: recordRef("designClaims", claim, claim && claim.text),
            label: nodeLabel(claim, "Design claim"),
            description: redact(claim && (claim.limitations || claim.calibrationResponse), 1200),
            createdAt: timestamp(claim && claim.ts),
            provenance: { methodPackId: claim && claim.methodPackId || null, inquiryEpisodeId: claim && claim.inquiryEpisodeId || null }
          }, [claim && claim.id, claim && claim.text]));
        });
        if (question) claimNodes.forEach(function(claim) {
          addEdge(question.id, "frames", claim.id, { declaredBy: "journal.questionTitle" });
        });
        list(j.sources).forEach(function(source) {
          addNode({
            id: identifier("source", source, source && source.citation),
            type: "source",
            record: recordRef("sources", source, source && source.citation),
            discipline: source && source.domain || "cross-disciplinary",
            label: nodeLabel(source, "Recorded source"),
            description: redact(source && (source.notes || source.context || source.historicalContext || source.humanitiesContext && source.humanitiesContext.historicalContext), 1500),
            url: safeUrl(source && (source.url || source.stableUrl), 500),
            createdAt: timestamp(source && source.ts),
            provenance: { citation: redact(source && source.citation, 900), kind: clip(source && source.kind, 80), sift: source && source.sift || null }
          }, [source && source.id, source && source.citation]);
        });
        list(j.evidenceCards).forEach(function(card) {
          addNode({
            id: identifier("evidence", card, card && card.text),
            type: "evidence",
            record: recordRef("evidenceCards", card, card && card.text),
            discipline: "cross-disciplinary",
            label: nodeLabel(card, "Evidence card"),
            description: redact(card && card.text, 1400),
            createdAt: timestamp(card && card.ts),
            provenance: { tag: clip(card && card.tag, 120), methodPackId: card && card.methodPackId || null, inquiryEpisodeId: card && card.inquiryEpisodeId || null, toolArtifactId: card && card.toolArtifactId || null }
          }, [card && card.id]);
        });
        list(j.modelSnapshots).forEach(function(model) {
          addNode({
            id: identifier("model", model, model && model.text),
            type: "model",
            record: recordRef("modelSnapshots", model, "model-v" + (model && model.v)),
            discipline: "scientific",
            label: nodeLabel(model, "Model snapshot"),
            description: redact(model && (model.knownUnknowns || model.deltaFromPrior), 1200),
            createdAt: timestamp(model && model.ts),
            provenance: { confidence: model && model.confidence, methodPackId: model && model.methodPackId || null, inquiryEpisodeId: model && model.inquiryEpisodeId || null }
          }, [model && model.id, "model-v" + (model && model.v)]);
        });
        list(j.testRun).forEach(function(run) {
          addNode({
            id: identifier("test-result", run, [run && run.criterionId, run && run.measured, run && run.unit].join("|")),
            type: "test_result",
            discipline: "engineering",
            record: recordRef("testRun", run, [run && run.criterionId, run && run.measured, run && run.unit].join("|")),
            label: nodeLabel(run, "Test result"),
            description: redact(run && run.observationText, 1200),
            createdAt: timestamp(run && run.ts),
            provenance: { criterionId: run && run.criterionId, measured: run && run.measured, unit: clip(run && run.unit, 80), passed: run && run.passed }
          }, [run && run.id]);
        });
        list(j.capturedArtifacts).forEach(function(artifact) {
          var artProv = artifact && artifact.provenance && typeof artifact.provenance === "object" ? artifact.provenance : {};
          var artSourceUrl = safeUrl(artifact && (artifact.sourceUrl || artProv.sourceUrl), 500);
          var artSourceRecordId = clip(artifact && (artifact.sourceRecordId || artProv.sourceRecordId), 180);
          var artifactNode = addNode({
            id: identifier("artifact", artifact, artifact && artifact.captureFingerprint),
            type: "tool_artifact",
            record: recordRef("capturedArtifacts", artifact, artifact && artifact.captureFingerprint),
            discipline: artifact && artifact.integrationContract && artifact.integrationContract.supportedMethodPacks || [],
            label: nodeLabel(artifact, "Tool artifact"),
            description: redact(artifact && (artifact.learnerNote || artifact.summary), 1500),
            url: artSourceUrl,
            createdAt: timestamp(artifact && (artifact.acceptedAt || artifact.generatedAt || artifact.queuedAt)),
            provenance: {
              sourceToolId: clip(artifact && artifact.sourceToolId, 120),
              sourceToolName: clip(artifact && artifact.sourceToolName, 180),
              sourceToolVersion: clip(artifact && artifact.sourceToolVersion, 80),
              sourceRecordId: artSourceRecordId,
              reproducibilityReceipt: artifact && artifact.reproducibilityReceipt || null,
              uncertaintyNote: redact(artifact && artifact.uncertaintyNote, 1e3)
            }
          }, [artifact && artifact.id, artifact && artifact.captureFingerprint]);
          var annotationBundle = artifact && artifact.data && artifact.data.annotations;
          var annotations = list(annotationBundle && annotationBundle.annotations);
          annotations.forEach(function(annotation) {
            var target = annotation && (annotation.target || annotation.inquiryTarget) || {};
            var annotationNode = addNode({
              id: identifier("annotation", annotation, [artifactNode.id, annotation && annotation.note, target.excerpt].join("|")),
              type: "annotation",
              discipline: "humanities",
              record: recordRef("annotations", annotation, annotation && annotation.note),
              label: redact(annotation && (annotation.note || annotation.content), 180) || "Close-reading annotation",
              description: redact(annotation && (annotation.note || annotation.content), 900),
              createdAt: timestamp(annotation && annotation.createdAt),
              provenance: {
                stance: relation(annotation && (annotation.stance || annotation.inquiryStance), annotation && (annotation.stance || annotation.inquiryStance)),
                rawStance: clip(annotation && (annotation.stance || annotation.inquiryStance), 60),
                sourceRecordId: clip(target.sourceRecordId || annotationBundle.sourceRecordId, 180),
                queryTerm: clip(target.queryTerm || annotationBundle.queryTerm, 80),
                excerpt: redact(target.excerpt, 500),
                sentenceIndex: target.sentenceIndex || null,
                stableUrl: safeUrl(target.stableUrl || annotationBundle.stableUrl, 500)
              }
            }, [annotation && annotation.id]);
            addEdge(annotationNode.id, "derivedFrom", artifactNode.id, { declaredBy: "tool annotation bundle" });
            var targetClaim = annotation && (annotation.targetClaimId || annotation.claimId);
            if (targetClaim) addEdge(annotationNode.id, relation(annotation.stance || annotation.inquiryStance, "contextualizes"), targetClaim, { warrant: annotation.note || annotation.content, declaredBy: "annotation stance" });
          });
        });
        list(j.evidenceCards).forEach(function(card) {
          if (card && card.toolArtifactId) addEdge(identifier("evidence", card, card && card.text), "derivedFrom", card.toolArtifactId, { declaredBy: "evidenceCard.toolArtifactId" });
        });
        list(j.claimEvidenceLinks).forEach(function(link) {
          var claimId = link && (link.claimId || link.claim);
          list(link && link.evidenceIds).forEach(function(evidenceId) {
            addEdge(evidenceId, relation(link.relationship || link.relation, "supports"), claimId, {
              warrant: link.warrant,
              qualifier: link.qualifier,
              rebuttal: link.rebuttal,
              declaredBy: "claimEvidenceLinks"
            });
          });
          list(link && (link.counterEvidenceIds || link.counterevidenceIds)).forEach(function(evidenceId) {
            addEdge(evidenceId, "complicates", claimId, { warrant: link.rebuttal || link.warrant, declaredBy: "claimEvidenceLinks.counterEvidenceIds" });
          });
        });
        var humanitiesTarget = claimNodes.find(function(node) {
          return node.type === "humanities_position";
        });
        list(j.sources).forEach(function(source) {
          var relationship = source && source.humanitiesContext && source.humanitiesContext.inquiryRelationship;
          if (!relationship || !humanitiesTarget) return;
          addEdge(identifier("source", source, source && source.citation), relation(relationship, "contextualizes"), humanitiesTarget.id, {
            warrant: source.notes || source.humanitiesContext.historicalContext,
            declaredBy: "source.humanitiesContext.inquiryRelationship"
          });
        });
        list(j.designClaims).forEach(function(claim) {
          var claimId = identifier("design-claim", claim, claim && claim.text);
          list(claim && claim.claimEvidenceRunIds).forEach(function(runId) {
            addEdge(runId, "supports", claimId, { warrant: claim.text, declaredBy: "designClaim.claimEvidenceRunIds" });
          });
        });
        var citationKeys = /* @__PURE__ */ Object.create(null);
        list(j.sources).forEach(function(source) {
          var bibliographic = source && (source.citationData || source.bibliography) || {};
          var key = clip(bibliographic.DOI || bibliographic.doi || source && source.doi, 300).toLowerCase() || clip(source && (source.url || source.stableUrl), 500).toLowerCase().replace(/[?#].*$/, "") || [clip(source && (source.title || source.citation), 300).toLowerCase(), clip(bibliographic.issued || source && source.publicationDate, 40)].join("|");
          if (!key || key === "|") return;
          if (citationKeys[key]) integrityIssues.push({ severity: "review", code: "duplicate_citation_record", nodeId: identifier("source", source, source && source.citation), message: "Two source records appear to describe the same work. Review them before citation export." });
          else citationKeys[key] = true;
        });
        var derivedAdjacency = /* @__PURE__ */ Object.create(null);
        edges.filter(function(edge) {
          return edge.type === "derivedFrom";
        }).forEach(function(edge) {
          if (!derivedAdjacency[edge.from]) derivedAdjacency[edge.from] = [];
          derivedAdjacency[edge.from].push(edge.to);
        });
        var visitState = /* @__PURE__ */ Object.create(null);
        var cycleNodes = /* @__PURE__ */ Object.create(null);
        Object.keys(derivedAdjacency).forEach(function(startId) {
          if (visitState[startId]) return;
          var trail = [];
          var stack = [{ id: startId, idx: 0 }];
          visitState[startId] = 1;
          trail.push(startId);
          while (stack.length) {
            var top = stack[stack.length - 1];
            var nextList = derivedAdjacency[top.id] || [];
            if (top.idx < nextList.length) {
              var nextId = nextList[top.idx++];
              if (visitState[nextId] === 1) {
                var pos = trail.indexOf(nextId);
                for (var ti = Math.max(0, pos); ti < trail.length; ti++) cycleNodes[trail[ti]] = true;
              } else if (!visitState[nextId]) {
                visitState[nextId] = 1;
                trail.push(nextId);
                stack.push({ id: nextId, idx: 0 });
              }
            } else {
              visitState[top.id] = 2;
              trail.pop();
              stack.pop();
            }
          }
        });
        if (Object.keys(cycleNodes).length) integrityIssues.push({ severity: "action", code: "cyclic_graph_provenance", nodeIds: Object.keys(cycleNodes), message: "Derived-from relationships contain a cycle, so provenance order is not trustworthy." });
        var incomingByClaim = /* @__PURE__ */ Object.create(null);
        claimNodes.filter(Boolean).forEach(function(claim) {
          incomingByClaim[claim.id] = [];
        });
        edges.forEach(function(edge) {
          if (incomingByClaim[edge.to] && ARGUMENT_RELATIONS.indexOf(edge.type) !== -1) incomingByClaim[edge.to].push(edge);
        });
        var diagnostics = integrityIssues.slice();
        claimNodes.filter(Boolean).forEach(function(claim) {
          var incoming = incomingByClaim[claim.id] || [];
          if (!incoming.some(function(edge) {
            return edge.type === "supports";
          })) diagnostics.push({ severity: "action", code: "unsupported_graph_claim", nodeId: claim.id, message: claim.label + " has no explicit supporting evidence relationship." });
        });
        edges.filter(function(edge) {
          return edge.type === "supports" && !edge.warrant;
        }).forEach(function(edge) {
          diagnostics.push({ severity: "action", code: "missing_graph_warrant", edgeId: edge.id, message: "A supporting evidence link is missing its explanatory warrant." });
        });
        if (claimNodes.length && !edges.some(function(edge) {
          return edge.type === "complicates" || edge.type === "contradicts";
        })) {
          diagnostics.push({ severity: "review", code: "graph_without_counterevidence", message: "No evidence relationship complicates or contradicts a current claim or position." });
        }
        var argumentNodeIds = /* @__PURE__ */ Object.create(null);
        edges.filter(function(edge) {
          return ARGUMENT_RELATIONS.indexOf(edge.type) !== -1;
        }).forEach(function(edge) {
          argumentNodeIds[edge.from] = true;
          argumentNodeIds[edge.to] = true;
        });
        nodes.filter(function(node) {
          return ["source", "evidence", "annotation", "test_result"].indexOf(node.type) !== -1 && !argumentNodeIds[node.id];
        }).forEach(function(node) {
          diagnostics.push({ severity: "review", code: "unlinked_graph_evidence", nodeId: node.id, message: node.label + " is recorded but not linked to a claim or position." });
        });
        var claimViews = claimNodes.filter(Boolean).map(function(claim) {
          return {
            claim,
            relationships: (incomingByClaim[claim.id] || []).map(function(edge) {
              return { edge, evidence: byId[edge.from] };
            }).filter(function(row) {
              return !!row.evidence;
            })
          };
        });
        var counts = /* @__PURE__ */ Object.create(null);
        nodes.forEach(function(node) {
          counts[node.type] = (counts[node.type] || 0) + 1;
        });
        var snapshotId = "snapshot:" + hash(safeJsonStringify({ nodes: nodes.map(function(node) {
          return [node.id, node.type, node.label, node.description, node.createdAt, node.provenance, node.record];
        }), edges }));
        return {
          schemaVersion: SCHEMA_VERSION,
          generatorVersion: VERSION,
          snapshotId,
          generatedAt: exportTimestamp(j),
          questionNodeId: question && question.id,
          nodes,
          edges,
          counts,
          claimViews,
          diagnostics,
          status: diagnostics.some(function(item) {
            return item.severity === "action";
          }) ? "action_needed" : diagnostics.length ? "review_recommended" : "ready"
        };
      }
      function toW3CWebAnnotations(journal, graph) {
        var evidenceGraph = graph && typeof graph === "object" && Array.isArray(graph.nodes) ? graph : buildEvidenceGraph(journal);
        var annotations = evidenceGraph.nodes.filter(function(node) {
          return node && node.type === "annotation";
        });
        return {
          "@context": "http://www.w3.org/ns/anno.jsonld",
          id: "urn:alloflow:annotation-page:" + hash((evidenceGraph.snapshotId || "") + "|" + annotations.map(function(node) {
            return node.id;
          }).join("|")),
          type: "AnnotationPage",
          generated: evidenceGraph.generatedAt,
          items: annotations.map(function(node) {
            var p = node.provenance || {};
            var source = safeUrl(p.stableUrl, 500) || (p.sourceRecordId ? "urn:alloflow:source:" + encodeURIComponent(p.sourceRecordId) : "urn:alloflow:source:unrecorded");
            var bodies = [{ type: "TextualBody", value: node.description, purpose: "commenting", format: "text/plain" }];
            if (p.rawStance) bodies.push({ type: "TextualBody", value: "stance:" + p.rawStance, purpose: "tagging" });
            var target = { source };
            if (p.excerpt) target.selector = { type: "TextQuoteSelector", exact: p.excerpt };
            return {
              id: "urn:alloflow:" + node.id,
              type: "Annotation",
              motivation: p.rawStance === "question" ? "questioning" : "commenting",
              body: bodies,
              target,
              created: node.createdAt || void 0,
              creator: { id: "urn:alloflow:learner", type: "Person", name: "AlloFlow learner" }
            };
          })
        };
      }
      function normalizeCslDate(value) {
        if (value === null || value === void 0 || value === "") return void 0;
        if (typeof value === "object" && Array.isArray(value["date-parts"])) {
          var parts = value["date-parts"].slice(0, 2).map(function(tuple) {
            if (!Array.isArray(tuple)) return null;
            var nums = tuple.slice(0, 3).filter(function(n) {
              return typeof n === "number" && Number.isInteger(n) && n >= -9999 && n <= 9999;
            });
            return nums.length ? nums : null;
          }).filter(Boolean);
          return parts.length ? { "date-parts": parts } : void 0;
        }
        if (typeof value === "number") {
          if (Number.isInteger(value) && value >= -9999 && value <= 9999) return { "date-parts": [[value]] };
          var numDate = new Date(value);
          return Number.isNaN(numDate.getTime()) ? void 0 : { "date-parts": [[numDate.getUTCFullYear(), numDate.getUTCMonth() + 1, numDate.getUTCDate()]] };
        }
        if (value instanceof Date) {
          return Number.isNaN(value.getTime()) ? void 0 : { "date-parts": [[value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate()]] };
        }
        var str = safeStr(value).trim();
        if (!str) return void 0;
        if (/^-?\d{1,4}$/.test(str)) return { "date-parts": [[Number(str)]] };
        var ymMatch = str.match(/^(\d{4})-(\d{1,2})$/);
        if (ymMatch) {
          var mNum = Number(ymMatch[2]);
          if (mNum >= 1 && mNum <= 12) return { "date-parts": [[Number(ymMatch[1]), mNum]] };
        }
        var ymdMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
        if (ymdMatch) {
          var mm = Number(ymdMatch[2]), dd = Number(ymdMatch[3]);
          if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) return { "date-parts": [[Number(ymdMatch[1]), mm, dd]] };
        }
        var monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
        var monthYear = str.match(/^([A-Za-z]+)\.?\s+(\d{4})$/);
        if (monthYear) {
          var mIdx = monthNames.indexOf(monthYear[1].slice(0, 3).toLowerCase());
          if (mIdx >= 0) return { "date-parts": [[Number(monthYear[2]), mIdx + 1]] };
        }
        if (typeof value === "string") {
          var date = new Date(str);
          if (!Number.isNaN(date.getTime())) return { "date-parts": [[date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]] };
        }
        var year = str.match(/\b(1[5-9]\d{2}|20\d{2}|21\d{2})\b/);
        return year ? { "date-parts": [[Number(year[1])]] } : void 0;
      }
      function normalizeCslNames(value) {
        var names = Array.isArray(value) ? value : value ? [value] : [];
        return names.map(function(name) {
          if (typeof name === "string") return { literal: redact(name, 300) };
          if (!name || typeof name !== "object") return null;
          var normalized = {};
          if (clip(name.family, 160)) normalized.family = redact(name.family, 160);
          if (clip(name.given, 160)) normalized.given = redact(name.given, 160);
          if (clip(name.literal, 300)) normalized.literal = redact(name.literal, 300);
          if (clip(name["non-dropping-particle"], 80)) normalized["non-dropping-particle"] = redact(name["non-dropping-particle"], 80);
          return Object.keys(normalized).length ? normalized : null;
        }).filter(Boolean);
      }
      function cleanUndefined(record) {
        Object.keys(record).forEach(function(key) {
          if (record[key] === void 0 || record[key] === null || record[key] === "") delete record[key];
        });
        return record;
      }
      function toCslJson(journal) {
        var rows = [];
        var seen = /* @__PURE__ */ Object.create(null);
        list(journal && journal.sources).forEach(function(source, index) {
          var meta = source && (source.citationData || source.bibliography) || {};
          var creator = meta.author || source && (source.creator || source.author);
          var item = cleanUndefined({
            id: clip(source && source.id, 160) || "alloflow-source-" + (index + 1),
            type: clip(meta.type, 80) || (/book/i.test(source && source.kind || "") ? "book" : /journal|article/i.test(source && source.kind || "") ? "article-journal" : /web|site/i.test(source && source.kind || "") ? "webpage" : "document"),
            title: redact(meta.title || source && (source.title || source.citation), 500) || "Untitled source",
            "container-title": redact(meta["container-title"] || meta.containerTitle, 300) || void 0,
            publisher: redact(meta.publisher || source && (source.publisher || source.provenance && source.provenance.publishingOrg), 240) || void 0,
            "publisher-place": redact(meta["publisher-place"] || meta.publisherPlace, 180) || void 0,
            URL: safeUrl(meta.URL || meta.url || source && (source.url || source.stableUrl || (/^https?:\/\//i.test(String(source.citation || "").trim()) ? source.citation : "")), 500) || void 0,
            DOI: clip(meta.DOI || meta.doi || source && source.doi, 200) || void 0,
            ISBN: clip(meta.ISBN || meta.isbn || source && source.isbn, 80) || void 0,
            ISSN: clip(meta.ISSN || meta.issn, 80) || void 0,
            author: normalizeCslNames(creator).length ? normalizeCslNames(creator) : void 0,
            editor: normalizeCslNames(meta.editor).length ? normalizeCslNames(meta.editor) : void 0,
            issued: normalizeCslDate(meta.issued || meta.publicationDate || meta.year || source && (source.publicationDate || source.year)),
            accessed: normalizeCslDate(meta.accessed || source && source.accessedAt),
            volume: clip(meta.volume, 40) || void 0,
            issue: clip(meta.issue, 40) || void 0,
            page: clip(meta.page || meta.pages || source && source.locator, 80) || void 0,
            language: clip(meta.language || source && source.language, 40) || void 0,
            note: redact(meta.note || source && (source.notes || source.humanitiesContext && source.humanitiesContext.historicalContext), 1200) || void 0
          });
          var key = item.DOI ? "doi:" + item.DOI.toLowerCase() : item.URL ? "url:" + item.URL.toLowerCase().replace(/[?#].*$/, "") : "title:" + item.title.toLowerCase() + "|" + JSON.stringify(item.issued || "");
          if (!seen[key]) {
            seen[key] = true;
            rows.push(item);
          }
        });
        list(journal && journal.capturedArtifacts).forEach(function(artifact, index) {
          var citation = artifact && artifact.integrationContract && artifact.integrationContract.citation || {};
          if (!clip(citation.text, 500) && !safeUrl(citation.url, 500)) return;
          rows.push(cleanUndefined({
            id: "alloflow-tool-artifact-" + (clip(artifact.id, 120) || index + 1),
            type: "dataset",
            title: redact(artifact.title, 500) || "AlloFlow tool artifact",
            URL: safeUrl(citation.url || artifact.sourceUrl || artifact.provenance && artifact.provenance.sourceUrl, 500) || void 0,
            author: artifact.sourceToolName ? [{ literal: redact(artifact.sourceToolName, 180) }] : void 0,
            version: clip(artifact.sourceToolVersion, 80) || void 0,
            issued: normalizeCslDate(artifact.acceptedAt || artifact.generatedAt || artifact.provenance && artifact.provenance.generatedAt),
            note: redact(citation.text || artifact.summary, 1200) || void 0
          }));
        });
        return rows;
      }
      function toRoCrate(journal, graph) {
        var evidenceGraph = graph && typeof graph === "object" && Array.isArray(graph.nodes) && Array.isArray(graph.edges) ? graph : buildEvidenceGraph(journal);
        var exportedAt = evidenceGraph.generatedAt;
        var metadataId = "ro-crate-metadata.json";
        var rootId = "./";
        var graphId = "#alloflow-evidence-graph";
        var entities = [
          { "@id": metadataId, "@type": "CreativeWork", about: { "@id": rootId }, conformsTo: { "@id": "https://w3id.org/ro/crate/1.3" } },
          {
            "@id": rootId,
            "@type": "Dataset",
            name: redact(journal && journal.questionTitle, 240) || "AlloFlow Inquiry Portfolio",
            description: "A bounded AlloFlow inquiry package containing claims, evidence relationships, source records, annotations, and reproducibility metadata.",
            datePublished: exportedAt,
            hasPart: [{ "@id": graphId }].concat(evidenceGraph.nodes.map(function(node) {
              return { "@id": "urn:alloflow:" + node.id };
            }))
          },
          {
            "@id": graphId,
            "@type": "Dataset",
            name: "AlloFlow Evidence Graph",
            version: String(SCHEMA_VERSION),
            description: "Explicit supports, complicates, contradicts, contextualizes, derivedFrom, requiresWarrant, and frames relationships.",
            hasPart: evidenceGraph.edges.map(function(edge) {
              return { "@id": "urn:alloflow:" + edge.id };
            })
          }
        ];
        evidenceGraph.nodes.forEach(function(node) {
          var type = node.type === "tool_artifact" || node.type === "test_result" ? "Dataset" : node.type === "annotation" ? "Comment" : "CreativeWork";
          var entity = {
            "@id": "urn:alloflow:" + node.id,
            "@type": type,
            name: node.label,
            description: node.description || void 0,
            dateCreated: node.createdAt || void 0,
            additionalType: "https://alloflow.org/evidence-node/" + node.type,
            isPartOf: { "@id": rootId },
            url: safeUrl(node.url, 500) || void 0,
            identifier: node.id,
            additionalProperty: [{ "@type": "PropertyValue", name: "discipline", value: Array.isArray(node.discipline) ? node.discipline.join(", ") : node.discipline }]
          };
          Object.keys(entity).forEach(function(key) {
            if (entity[key] === void 0) delete entity[key];
          });
          entities.push(entity);
        });
        evidenceGraph.edges.forEach(function(edge) {
          entities.push({
            "@id": "urn:alloflow:" + edge.id,
            "@type": "PropertyValue",
            name: edge.type,
            value: edge.from + " -> " + edge.to,
            description: edge.warrant || void 0,
            subjectOf: { "@id": "urn:alloflow:" + edge.from },
            isPartOf: { "@id": graphId },
            additionalProperty: [
              { "@type": "PropertyValue", name: "from", value: edge.from },
              { "@type": "PropertyValue", name: "to", value: edge.to },
              { "@type": "PropertyValue", name: "relationship", value: edge.type }
            ]
          });
        });
        return { "@context": "https://w3id.org/ro/crate/1.3/context", "@graph": entities };
      }
      function sanitizePortableJournal(journal) {
        var active = typeof Set === "function" ? /* @__PURE__ */ new Set() : null;
        var nodeCount = 0;
        function walk(value, key, depth) {
          if (depth > 18) return "[depth limit reached]";
          if (value == null || typeof value === "boolean") return value;
          if (typeof value === "number") return Number.isFinite(value) ? value : void 0;
          if (typeof value === "string") {
            var cleanedVal = value.replace(/[\u0000-\u001F\u007F]+/g, "").trim();
            if (/Ref$/.test(key || "") && cleanedVal.indexOf("media:") === 0) return void 0;
            if (/^(audioBase64|sketchDataUrl|rawFile|fileBytes)$/i.test(key || "") || /^data:(audio|image|video)\//i.test(cleanedVal)) return void 0;
            return redact(value, 12e3);
          }
          if (typeof value !== "object") return void 0;
          if (++nodeCount > MAX_PORTABLE_NODES) return "[size limit reached]";
          if (active && active.has(value)) return "[circular reference]";
          if (active) active.add(value);
          try {
            if (Array.isArray(value)) {
              return value.slice(0, MAX_COLLECTION_ITEMS).map(function(item) {
                return walk(item, "", depth + 1);
              }).filter(function(item) {
                return item !== void 0;
              });
            }
            var out = {};
            Object.keys(value).slice(0, 500).forEach(function(childKey) {
              if (childKey === "loadWarning" || childKey === "originalSchemaVersion" || childKey === "__proto__" || childKey === "constructor" || childKey === "prototype") return;
              var child = walk(value[childKey], childKey, depth + 1);
              if (child !== void 0) out[childKey] = child;
            });
            return out;
          } finally {
            if (active) active.delete(value);
          }
        }
        var rootObj = journal && typeof journal === "object" && !Array.isArray(journal) ? journal : {};
        return walk(rootObj, "", 0) || {};
      }
      function validateEvidenceGraph(graph) {
        var errors = [];
        if (!graph || typeof graph !== "object" || Array.isArray(graph)) return { ok: false, errors: ["graph must be an object"] };
        if (graph.schemaVersion !== SCHEMA_VERSION) errors.push("unsupported evidence graph schemaVersion");
        if (!Array.isArray(graph.nodes)) errors.push("nodes must be an array");
        if (!Array.isArray(graph.edges)) errors.push("edges must be an array");
        var ids = /* @__PURE__ */ Object.create(null);
        list(graph.nodes).forEach(function(node, index) {
          if (!node || typeof node !== "object" || !clip(node.id, 200) || !clip(node.type, 80)) errors.push("node " + index + " requires id and type");
          else if (ids[node.id]) errors.push("duplicate node id: " + node.id);
          else ids[node.id] = true;
        });
        var edgeIds = /* @__PURE__ */ Object.create(null);
        list(graph.edges).forEach(function(edge, index) {
          if (!edge || typeof edge !== "object" || !clip(edge.id, 200) || RELATION_TYPES.indexOf(edge.type) === -1) errors.push("edge " + index + " has an invalid id or relationship type");
          else if (edgeIds[edge.id]) errors.push("duplicate edge id: " + edge.id);
          else edgeIds[edge.id] = true;
          if (edge && (typeof edge.from !== "string" || typeof edge.to !== "string" || !ids[edge.from] || !ids[edge.to])) errors.push("edge " + (edge.id || index) + " references a missing node");
        });
        return { ok: errors.length === 0, errors };
      }
      function validateInteroperabilityBundle(bundle) {
        var errors = [];
        if (!bundle || typeof bundle !== "object" || Array.isArray(bundle)) return { ok: false, errors: ["bundle must be an object"] };
        if (bundle.format !== "alloflow-inquiry-interoperability-bundle") errors.push("unsupported bundle format");
        if (bundle.schemaVersion !== SCHEMA_VERSION) errors.push("unsupported bundle schemaVersion");
        var graphResult = validateEvidenceGraph(bundle.evidenceGraph);
        if (!graphResult.ok) errors = errors.concat(graphResult.errors.map(function(error) {
          return "evidenceGraph: " + error;
        }));
        if (!bundle.portfolio || typeof bundle.portfolio !== "object" || Array.isArray(bundle.portfolio)) errors.push("portable portfolio is required");
        if (!bundle.webAnnotations || bundle.webAnnotations.type !== "AnnotationPage" || !Array.isArray(bundle.webAnnotations.items)) errors.push("W3C AnnotationPage is invalid");
        if (!Array.isArray(bundle.cslJson)) errors.push("cslJson must be an array");
        if (!bundle.roCrateMetadata || !Array.isArray(bundle.roCrateMetadata["@graph"])) errors.push("RO-Crate @graph is required");
        return { ok: errors.length === 0, errors };
      }
      function importPortableBundle(bundle) {
        var validation = validateInteroperabilityBundle(bundle);
        if (!validation.ok) return { ok: false, errors: validation.errors, portfolio: null };
        try {
          var sanitized = sanitizePortableJournal(bundle.portfolio);
          var cloned = JSON.parse(JSON.stringify(sanitized), function(k, v) {
            return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
          });
          return { ok: true, errors: [], portfolio: cloned };
        } catch (_) {
          return { ok: false, errors: ["portable portfolio could not be serialized"], portfolio: null };
        }
      }
      function buildInteroperabilityBundle(journal, options) {
        var graph = buildEvidenceGraph(journal);
        var opts = options && typeof options === "object" ? options : {};
        var bundle = {
          format: "alloflow-inquiry-interoperability-bundle",
          schemaVersion: SCHEMA_VERSION,
          snapshotId: graph.snapshotId,
          exportedAt: timestamp(opts.exportedAt) || (/* @__PURE__ */ new Date()).toISOString(),
          portfolio: sanitizePortableJournal(journal),
          evidenceGraph: graph,
          webAnnotations: toW3CWebAnnotations(journal, graph),
          cslJson: toCslJson(journal),
          roCrateMetadata: toRoCrate(journal, graph)
        };
        bundle.validation = validateInteroperabilityBundle(bundle);
        return bundle;
      }
      return Object.freeze({
        version: VERSION,
        schemaVersion: SCHEMA_VERSION,
        relationTypes: RELATION_TYPES,
        buildEvidenceGraph,
        toW3CWebAnnotations,
        toCslJson,
        toRoCrate,
        sanitizePortableJournal,
        validateEvidenceGraph,
        validateInteroperabilityBundle,
        importPortableBundle,
        buildInteroperabilityBundle
      });
    });
    var _alloE2PropT = null;
    function _alloE2T(key, fallback, params) {
      var fn = (typeof _alloE2PropT === "function" ? _alloE2PropT : null) || (typeof window !== "undefined" && typeof window.__alloT === "function" ? window.__alloT : null);
      var val = null;
      if (fn) {
        try {
          val = params !== void 0 ? fn(key, params) : fn(key);
        } catch (_) {
          val = null;
        }
      }
      var out = typeof val === "string" && val.trim() && val !== key ? val : fallback;
      if (params && typeof params === "object" && typeof out === "string") {
        Object.keys(params).forEach(function(name) {
          out = out.split("{" + name + "}").join(String(params[name]));
        });
      }
      return out;
    }
    (function() {
      "use strict";
      if (window.AlloModules && window.AlloModules.ResearchHub && window.AlloModules.ResearchHub.__tier >= 4) {
        console.log("[CDN] ResearchHub already loaded, skipping");
        return;
      }
      var React = window.React;
      if (!React) {
        console.error("[ResearchHub] React not found on window");
        return;
      }
      var useState = React.useState;
      var useEffect = React.useEffect;
      var useRef = React.useRef;
      var useCallback = React.useCallback;
      var useMemo = React.useMemo;
      (function() {
        if (typeof document === "undefined" || !document.head || document.getElementById("allo-research-hub-a11y-css")) return;
        var st = document.createElement("style");
        st.id = "allo-research-hub-a11y-css";
        st.textContent = [
          '[data-help-key="research_hub"] :is(button,[role="tab"],[role="button"],input[type="range"],select,summary,a), [aria-labelledby="research-hub-dialog-title"] :is(button,[role="tab"],[role="button"],input[type="range"],select,summary,a), [aria-labelledby="research-allosheet-title"] :is(button,[role="tab"],[role="button"],input[type="range"],select,summary,a) { touch-action: manipulation; }',
          '[data-help-key="research_hub"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible, [aria-labelledby="research-hub-dialog-title"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible, [aria-labelledby="research-allosheet-title"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible { outline: 3px solid #4f46e5; outline-offset: 2px; }',
          '[data-help-key="research_hub"] .rh-header :is(button,select,a):focus-visible { outline: 3px solid #fde047 !important; outline-offset: 2px !important; }',
          '.theme-dark [data-help-key="research_hub"] [role="dialog"], .theme-dark [data-help-key="research_hub"] [role="alertdialog"], .theme-dark [aria-labelledby="research-allosheet-title"] { background: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }',
          '.theme-dark [data-help-key="research_hub"] :is(section, details, article, fieldset, [data-research-command], [data-research-method-pack], [data-research-lane-match], [data-research-question-coach], [data-inquiry-portfolio], [data-research-evidence-graph], [data-research-storage-health], [data-integration-health-summary], [data-research-exit-hint], [data-research-recovery-warning], [data-research-capture-review], [data-research-citations-preview], [data-research-ethics-check], [role="note"], .rh-card), .theme-dark [aria-labelledby="research-allosheet-title"] :is(fieldset, [role="group"] > div, [role="note"], .rh-card) { background: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
          '.theme-dark [data-help-key="research_hub"] :is(.rh-subcard, .rh-callout, [role="listitem"], [data-research-question-coach] > div > div, [data-import-preview], [data-capture-privacy-findings], [data-capture-unregistered-warning], [data-legacy-artifact-repair] > div > div) { background: #0f172a !important; background-image: none !important; color: #e2e8f0 !important; border-color: #475569 !important; }',
          '.theme-dark [data-help-key="research_hub"] .rh-btn-sec, .theme-dark [aria-labelledby="research-allosheet-title"] .rh-btn-sec { background: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }',
          '.theme-dark [data-help-key="research_hub"] summary { background: #1e293b !important; background-image: none !important; color: #f8fafc !important; }',
          '.theme-dark [data-help-key="research_hub"] :is(input, select, textarea), .theme-dark [aria-labelledby="research-allosheet-title"] :is(input, select, textarea) { background: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }',
          '.theme-dark [data-help-key="research_hub"] [role="dialog"] > div:not(:first-of-type) :is(p, span, div, h3, h4, strong, label, li, legend):not(button):not(button *), .theme-dark [aria-labelledby="research-allosheet-title"] :is(h2, p, span, strong, label, legend) { color: #e2e8f0 !important; }',
          '.theme-dark [data-help-key="research_hub"] button[data-research-method-pack] * { color: #e2e8f0 !important; }',
          '.theme-dark [data-help-key="research_hub"] button[data-research-method-pack] span:is([style*="rgba(255,255,255"], [style*="rgba(255, 255, 255"]) { background: #0f172a !important; }',
          '.theme-dark [data-help-key="research_hub"] [data-research-save-status] { background: #0f172a !important; border: 1px solid #94a3b8 !important; }',
          '.theme-contrast [data-help-key="research_hub"] [role="dialog"], .theme-contrast [data-help-key="research_hub"] [role="alertdialog"], .theme-contrast [aria-labelledby="research-allosheet-title"], .theme-contrast [data-help-key="research_hub"] :is([role="note"], [role="status"], [role="alert"], [role="listitem"], [data-research-method-pack], [data-research-lane-match], [data-research-question-coach], [data-research-question-coach] div, [data-research-command], [data-inquiry-portfolio], [data-research-evidence-graph], [data-research-storage-health], [data-integration-health-summary], [data-research-exit-hint], [data-research-recovery-warning], [data-research-capture-review], [data-research-citations-preview], [data-research-ethics-check], [data-import-preview], .rh-card, .rh-subcard, .rh-callout, section, article, fieldset, details, summary, input, textarea, select, label) { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border-color: #ffff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] [data-research-method-pack] * { background: transparent !important; background-image: none !important; }',
          '.theme-contrast [data-help-key="research_hub"] [role="dialog"] > div:first-of-type { background: #000000 !important; background-image: none !important; border-bottom: 2px solid #ffff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] :is(span, p, div, h2, h3, h4, strong, li, legend):not(button):not(button *) { color: #ffff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] button, .theme-contrast [aria-labelledby="research-allosheet-title"] button { background: #000000 !important; background-image: none !important; color: #00ff00 !important; border: 2px solid #00ff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] button *, .theme-contrast [aria-labelledby="research-allosheet-title"] button * { color: #00ff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] button:hover:not(:disabled), .theme-contrast [aria-labelledby="research-allosheet-title"] button:hover:not(:disabled) { background: #00ff00 !important; color: #000000 !important; border-color: #ffff00 !important; }',
          '.theme-contrast [data-help-key="research_hub"] button:hover:not(:disabled) *, .theme-contrast [aria-labelledby="research-allosheet-title"] button:hover:not(:disabled) * { color: #000000 !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]), [aria-labelledby="research-allosheet-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]), [aria-labelledby="research-hub-reset-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border: 1px solid var(--allo-rt-border, #cbd5e1) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(section, details, article, fieldset, [data-research-command], [data-research-method-pack], [data-research-lane-match], [data-research-question-coach], [data-inquiry-portfolio], [data-research-evidence-graph], [data-research-storage-health], [data-integration-health-summary], [data-research-exit-hint], [data-research-recovery-warning], [data-research-capture-review], [data-research-citations-preview], [data-research-ethics-check], [data-import-preview], [role="note"], [role="listitem"], .rh-card, .rh-subcard, .rh-callout), [aria-labelledby="research-allosheet-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(fieldset, [role="group"] > div, [role="note"], .rh-card, .rh-subcard) { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; background-image: none !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .rh-btn-sec, [aria-labelledby="research-allosheet-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .rh-btn-sec { background: var(--allo-rt-surface-raised, var(--allo-rt-surface, #ffffff)) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) summary { background: var(--allo-rt-surface-raised, var(--allo-rt-surface, #f8fafc)) !important; background-image: none !important; color: var(--allo-rt-fg, #0f172a) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input, select, textarea), [aria-labelledby="research-allosheet-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input, select, textarea) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) > div:not(:first-of-type) :is(p, span, div, h3, h4, strong, label, li, legend):not(button):not(button *), [aria-labelledby="research-allosheet-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(h2, p, span, strong, label, legend), [aria-labelledby="research-hub-reset-title"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(h3, p) { color: var(--allo-rt-fg, #0f172a) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) button[data-research-method-pack] * { color: var(--allo-rt-fg, #0f172a) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) button[data-research-method-pack] span:is([style*="rgba(255,255,255"], [style*="rgba(255, 255, 255"]) { background: var(--allo-rt-bg, #ffffff) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme]:is([data-reading-theme="dark"], [data-reading-theme="highContrast"]) [data-research-save-status] { background: var(--allo-rt-bg, #0f172a) !important; border: 1px solid currentColor !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc), :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc), :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-hub-reset-title"][data-reading-theme="highContrast"]:not(#rh-hc) { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) :is(section, details, summary, article, fieldset, label, [role="note"], [role="status"], [role="alert"], [role="listitem"], [data-research-command], [data-research-method-pack], [data-research-lane-match], [data-research-question-coach], [data-research-question-coach] div, [data-inquiry-portfolio], [data-research-evidence-graph], [data-research-storage-health], [data-integration-health-summary], [data-research-exit-hint], [data-research-recovery-warning], [data-research-capture-review], [data-research-citations-preview], [data-research-ethics-check], [data-import-preview], [data-help-key="research_hub_dev_level"], .rh-card, .rh-subcard, .rh-callout, input, textarea, select) { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border-color: #ffff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) :is(p, span, div, h2, h3, h4, strong, label, li, legend):not(button):not(button *), :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc) :is(h2, p, span, strong, label, legend) { color: #ffff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) button, :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc) button { background: #000000 !important; background-image: none !important; color: #00ff00 !important; border: 2px solid #00ff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) button *, :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc) button * { background: transparent !important; background-image: none !important; color: #00ff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) button:hover:not(:disabled), :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc) button:hover:not(:disabled) { background: #00ff00 !important; color: #000000 !important; border-color: #ffff00 !important; }',
          ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"]:not(#rh-hc) button:hover:not(:disabled) *, :is(.theme-contrast, [data-reading-theme="highContrast"]) [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"]:not(#rh-hc) button:hover:not(:disabled) * { color: #000000 !important; }',
          // A light reading theme inside the dark or high-contrast app: the dialog is light, so
          // the app-theme rules above must not keep painting its cards dark. The unused id in
          // :not() only adds the weight needed to win.
          ':is(.theme-dark, .theme-contrast) [data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#rh-rt) > div:not(:first-of-type) :is(section, details, article, fieldset, label, summary, [role="note"], [role="listitem"], [role="status"], [role="alert"], .rh-card, .rh-subcard, .rh-callout, [data-research-question-coach], [data-research-question-coach] div:not([role="progressbar"], [role="progressbar"] *), [data-research-method-pack]) { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; background-image: none !important; }',
          ':is(.theme-dark, .theme-contrast) [data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#rh-rt) [data-help-key="research_hub_dev_level"], :is(.theme-dark, .theme-contrast) [data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#rh-rt) [data-help-key="research_hub_dev_level"] span { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; color: var(--allo-rt-fg, #0f172a) !important; }',
          ':is(.theme-dark, .theme-contrast) [data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#rh-rt) > div:not(:first-of-type) span:is([style*="rgba(255,255,255"], [style*="rgba(255, 255, 255"]) { background: var(--allo-rt-bg, #ffffff) !important; }',
          ':is(.theme-dark, .theme-contrast) [data-help-key="research_hub"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""], [data-reading-theme="default"], [data-reading-theme="dark"], [data-reading-theme="highContrast"]):not(#rh-rt) > div:not(:first-of-type) :is(p, span, div, h2, h3, h4, strong, label, legend, li, summary):not(button:not([data-research-method-pack]) *) { color: var(--allo-rt-fg, #0f172a) !important; }',
          '[data-help-key="research_hub"] [role="dialog"][data-reading-theme="highContrast"] :focus-visible, [aria-labelledby="research-allosheet-title"][data-reading-theme="highContrast"] :focus-visible, [aria-labelledby="research-hub-reset-title"][data-reading-theme="highContrast"] :focus-visible, .theme-contrast [data-help-key="research_hub"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
          '@media (forced-colors: active) { [data-help-key="research_hub"] [role="dialog"], [data-help-key="research_hub"] [role="alertdialog"], [aria-labelledby="research-allosheet-title"] { border: 2px solid CanvasText !important; } [data-help-key="research_hub"] :is(article, section, details, .rh-card, .rh-subcard, .rh-callout) { border: 1px solid CanvasText !important; } [data-help-key="research_hub"] [aria-pressed="true"] { background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; forced-color-adjust: none; } [data-help-key="research_hub"] [role="progressbar"] { border: 1px solid CanvasText !important; } [data-help-key="research_hub"] [role="progressbar"] > div { background: Highlight !important; forced-color-adjust: none; } [data-help-key="research_hub"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible, [aria-labelledby="research-hub-dialog-title"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible, [aria-labelledby="research-allosheet-title"] :is(button,[role="tab"],[role="button"],input,select,textarea,summary,a):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
          '@media (prefers-reduced-motion: reduce) { [data-help-key="research_hub"] *, [aria-labelledby="research-hub-dialog-title"] *, [aria-labelledby="research-allosheet-title"] * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }'
        ].join("\n");
        document.head.appendChild(st);
      })();
      function useResearchBionic() {
        var hookRef = useRef(typeof window !== "undefined" && typeof window.__alloUseBionic === "function" ? window.__alloUseBionic : function() {
          return false;
        });
        var on = false;
        try {
          on = !!hookRef.current();
        } catch (_) {
          on = false;
        }
        return function(s) {
          return on && typeof s === "string" && typeof window !== "undefined" && typeof window.__alloBionicReact === "function" ? window.__alloBionicReact(s) : s;
        };
      }
      function tr(tFn, key, fallback, params) {
        var val = null;
        if (typeof tFn === "function") {
          try {
            val = params !== void 0 ? tFn(key, params) : tFn(key);
          } catch (_) {
            val = null;
          }
        }
        var out = typeof val === "string" && val.trim() && val !== key ? val : _alloE2T(key, fallback, params);
        if (params && typeof params === "object" && typeof out === "string") {
          Object.keys(params).forEach(function(name) {
            out = out.split("{" + name + "}").join(String(params[name]));
          });
        }
        return out;
      }
      function _scrubResearchPii(text) {
        var s = String(text == null ? "" : text);
        if (!s) return "";
        try {
          if (typeof window !== "undefined") {
            if (window.UtilsPure && typeof window.UtilsPure.scrubPii === "function") s = window.UtilsPure.scrubPii(s);
            else if (typeof window.scrubPII === "function") s = window.scrubPII(s);
          }
        } catch (_) {
        }
        return s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email omitted]").replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[id omitted]").replace(/\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g, "[phone omitted]").replace(/(?:\bsk-[A-Za-z0-9_-]{20,}\b|\bAIza[A-Za-z0-9_-]{20,}\b|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{20,}\b|\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|authorization\s*:\s*bearer\s+[A-Za-z0-9._~-]{12,})/gi, "[credential omitted]");
      }
      function isResearchGlobalMuted() {
        if (typeof window === "undefined") return false;
        if (typeof window.__alloIsGlobalMuted === "function") {
          try {
            if (window.__alloIsGlobalMuted()) return true;
          } catch (_) {
          }
        }
        return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
      }
      function getEvidenceGraphApi() {
        return typeof window !== "undefined" ? window.AlloFlowResearchEvidenceGraph || null : null;
      }
      function buildEvidenceGraph(journal) {
        var api = getEvidenceGraphApi();
        if (api && typeof api.buildEvidenceGraph === "function") return api.buildEvidenceGraph(journal);
        return { schemaVersion: 2, generatorVersion: "unavailable", generatedAt: (/* @__PURE__ */ new Date()).toISOString(), nodes: [], edges: [], counts: {}, claimViews: [], diagnostics: [{ severity: "action", code: "evidence_graph_unavailable", message: _alloE2T("research_hub.ui.evidence_graph_unavailable", "The evidence graph module did not load.") }], status: "action_needed" };
      }
      function buildW3CWebAnnotations(journal, graph) {
        var api = getEvidenceGraphApi();
        return api && typeof api.toW3CWebAnnotations === "function" ? api.toW3CWebAnnotations(journal, graph) : [];
      }
      function buildCslJson(journal) {
        var api = getEvidenceGraphApi();
        return api && typeof api.toCslJson === "function" ? api.toCslJson(journal) : [];
      }
      function buildRoCrate(journal, graph) {
        var api = getEvidenceGraphApi();
        return api && typeof api.toRoCrate === "function" ? api.toRoCrate(journal, graph) : { "@context": "https://w3id.org/ro/crate/1.1/context", "@graph": [] };
      }
      function buildInteroperabilityBundle(journal, options) {
        var api = getEvidenceGraphApi();
        return api && typeof api.buildInteroperabilityBundle === "function" ? api.buildInteroperabilityBundle(journal, options) : { ok: false, errors: ["Evidence Graph interoperability module unavailable."] };
      }
      function validateEvidenceGraph(graph) {
        var api = getEvidenceGraphApi();
        return api && typeof api.validateEvidenceGraph === "function" ? api.validateEvidenceGraph(graph) : { ok: false, errors: ["Evidence Graph validator unavailable."] };
      }
      function validateInteroperabilityBundle(bundle) {
        var api = getEvidenceGraphApi();
        return api && typeof api.validateInteroperabilityBundle === "function" ? api.validateInteroperabilityBundle(bundle) : { ok: false, errors: ["Interoperability validator unavailable."] };
      }
      function importPortableBundle(bundle) {
        var api = getEvidenceGraphApi();
        return api && typeof api.importPortableBundle === "function" ? api.importPortableBundle(bundle) : { ok: false, errors: ["Interoperability importer unavailable."], portfolio: null };
      }
      var STORAGE_KEY = "alloflow_research_hub_v1";
      var RECOVERY_STORAGE_KEY = "alloflow_research_hub_recovery_v1";
      var CAPTURE_INBOX_KEY = "alloflow_research_capture_inbox_v1";
      var MEDIA_DB_NAME = "alloflow-research-media-v1";
      var MEDIA_STORE_NAME = "media";
      var MEDIA_INLINE_THRESHOLD_BYTES = 2048;
      var MAX_PORTFOLIO_IMPORT_BYTES = 12 * 1024 * 1024;
      var MAX_CAPTURE_BYTES = 6e4;
      var MAX_CAPTURE_INBOX_ITEMS = 20;
      var MAX_CAPTURES_PER_TOOL_PER_MINUTE = 5;
      var CAPTURE_RATE_WINDOW_MS = 6e4;
      var RESEARCH_STORAGE_SOFT_LIMIT_BYTES = 4 * 1024 * 1024;
      var RESEARCH_STORAGE_WARNING_RATIO = 0.7;
      var TOOL_INTEGRATION_CONTRACT_VERSION = 1;
      var TOOL_INTEGRATION_METHOD_PACKS = [
        "scientific_investigation",
        "engineering_design",
        "humanistic_interpretation",
        "community_qualitative",
        "civic_policy",
        "creative_cultural"
      ];
      var registeredToolIntegrations = /* @__PURE__ */ Object.create(null);
      var registeredCaptureSanitizers = /* @__PURE__ */ Object.create(null);
      function isSafeRegistryKey(key) {
        return typeof key === "string" && !!key && key !== "__proto__" && key !== "constructor" && key !== "prototype";
      }
      function safeResearchHttpUrl(raw) {
        var s = String(raw || "").trim().slice(0, 500);
        if (!s) return "";
        try {
          var parsed = new URL(s);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:" || parsed.username || parsed.password) return "";
          return parsed.href;
        } catch (_) {
          return "";
        }
      }
      function safeResearchAudioDataUrl(raw) {
        var s = String(raw || "").trim();
        if (!s || s.length > 14 * 1024 * 1024) return "";
        return /^data:audio\/[a-z0-9.+-]+(?:;\s*[a-z0-9-]+=[a-z0-9.+-]+)*;base64,[A-Za-z0-9+/=\s]+$/i.test(s) ? s : "";
      }
      function isPlainRecord(value) {
        return !!value && typeof value === "object" && !Array.isArray(value);
      }
      function safeJsonReviver(key, val) {
        return key === "__proto__" || key === "constructor" || key === "prototype" ? void 0 : val;
      }
      function safeJsonClone(value) {
        try {
          return JSON.parse(JSON.stringify(value), safeJsonReviver);
        } catch (_) {
          return null;
        }
      }
      function utf8ByteLength(value) {
        var text = String(value || "");
        try {
          return new TextEncoder().encode(text).length;
        } catch (_) {
          try {
            return unescape(encodeURIComponent(text)).length;
          } catch (_2) {
            return text.length * 2;
          }
        }
      }
      function researchStorageHealth(journal) {
        var journalRaw = "";
        try {
          journalRaw = JSON.stringify(journal || {});
        } catch (_) {
          journalRaw = "";
        }
        var inboxRaw = safeLocal(CAPTURE_INBOX_KEY) || "";
        var recoveryRaw = safeLocal(RECOVERY_STORAGE_KEY) || "";
        var bytes = utf8ByteLength(journalRaw) + utf8ByteLength(inboxRaw) + utf8ByteLength(recoveryRaw);
        var ratio = bytes / RESEARCH_STORAGE_SOFT_LIMIT_BYTES;
        return {
          bytes,
          limitBytes: RESEARCH_STORAGE_SOFT_LIMIT_BYTES,
          ratio,
          percent: Math.min(999, Math.round(ratio * 100)),
          status: ratio >= 1 ? "over_limit" : ratio >= 0.9 ? "critical" : ratio >= RESEARCH_STORAGE_WARNING_RATIO ? "warning" : "healthy"
        };
      }
      function validateToolIntegrationContract(input) {
        var issues = [];
        if (!isPlainRecord(input)) return { ok: false, issues: ["contract must be an object"], contract: null };
        if (input.schemaVersion !== TOOL_INTEGRATION_CONTRACT_VERSION) issues.push("schemaVersion must be " + TOOL_INTEGRATION_CONTRACT_VERSION);
        var id = String(input.id || "").trim();
        if (!/^[a-z0-9][a-z0-9_-]{1,79}$/.test(id) || !isSafeRegistryKey(id)) issues.push("id must be a stable lowercase tool identifier");
        if (!String(input.name || "").trim()) issues.push("name is required");
        if (!String(input.version || "").trim()) issues.push("version is required");
        if (!isPlainRecord(input.license) || !String(input.license.name || input.license.spdx || "").trim()) issues.push("license name or SPDX identifier is required");
        if (!isPlainRecord(input.citation) || !String(input.citation.text || "").trim()) issues.push("citation text is required");
        if (!Array.isArray(input.supportedMethodPacks) || !input.supportedMethodPacks.length) issues.push("supportedMethodPacks must name at least one inquiry approach");
        else input.supportedMethodPacks.forEach(function(packId) {
          if (TOOL_INTEGRATION_METHOD_PACKS.indexOf(packId) === -1) issues.push("unsupported method pack: " + String(packId));
        });
        if (!isPlainRecord(input.capabilities) || input.capabilities.captureArtifact !== true) issues.push("capabilities.captureArtifact must be true");
        if (!isPlainRecord(input.privacy) || input.privacy.learnerApprovalRequired !== true) issues.push("privacy.learnerApprovalRequired must be true");
        if (input.privacy && input.privacy.sanitizerRequired === true && !String(input.privacy.sanitizerId || "").trim()) issues.push("privacy.sanitizerId is required when sanitizerRequired is true");
        var reviewedAtMs = Date.parse(String(input.reviewedAt || ""));
        var reviewAfterMs = Date.parse(String(input.reviewAfter || ""));
        if (!isFinite(reviewedAtMs)) issues.push("reviewedAt must be an ISO date");
        if (!isFinite(reviewAfterMs)) issues.push("reviewAfter must be an ISO date");
        if (isFinite(reviewedAtMs) && isFinite(reviewAfterMs) && reviewAfterMs <= reviewedAtMs) issues.push("reviewAfter must be later than reviewedAt");
        if (!isPlainRecord(input.reproducibility) || !Array.isArray(input.reproducibility.requiredFields) || !input.reproducibility.requiredFields.length) issues.push("reproducibility.requiredFields is required");
        else {
          var allowedReceiptFields = ["softwareVersion", "sourceRecordId", "parameters", "randomSeed", "limitations", "datasetVersion", "transformations"];
          input.reproducibility.requiredFields.forEach(function(field) {
            if (allowedReceiptFields.indexOf(field) === -1) issues.push("unknown reproducibility field: " + String(field));
          });
          ["softwareVersion", "limitations"].forEach(function(minimumField) {
            if (input.reproducibility.requiredFields.indexOf(minimumField) === -1) issues.push("reproducibility.requiredFields must include " + minimumField);
          });
        }
        var clone = safeJsonClone(input);
        if (!clone) issues.push("contract must be JSON-serializable");
        else if (JSON.stringify(clone).length > 2e4) issues.push("contract exceeds the 20,000-character metadata limit");
        return { ok: issues.length === 0, issues, contract: clone };
      }
      function registerToolIntegration(input) {
        var checked = validateToolIntegrationContract(input);
        if (!checked.ok) return checked;
        registeredToolIntegrations[checked.contract.id] = checked.contract;
        return { ok: true, issues: [], contract: checked.contract };
      }
      function registerCaptureSanitizer(toolId, sanitizerId, sanitizer) {
        var id = String(toolId || "").trim();
        var sid = String(sanitizerId || "").trim();
        if (!isSafeRegistryKey(id) || !sid || typeof sanitizer !== "function") return { ok: false, reason: "toolId, sanitizerId, and a sanitizer function are required." };
        registeredCaptureSanitizers[id] = { id: sid, sanitize: sanitizer };
        return { ok: true, toolId: id, sanitizerId: sid };
      }
      function transformCaptureStrings(value, transform, depth, keyName) {
        if (depth > 10) return value;
        if (typeof value === "string") return transform(value, keyName);
        if (Array.isArray(value)) return value.map(function(item) {
          return transformCaptureStrings(item, transform, depth + 1, keyName);
        });
        if (isPlainRecord(value)) {
          var out = {};
          Object.keys(value).forEach(function(key) {
            if (key === "integrationContract") {
              out[key] = value[key];
              return;
            }
            out[key] = transformCaptureStrings(value[key], transform, depth + 1, key);
          });
          return out;
        }
        return value;
      }
      function enforceCapturePrivacy(input, contract) {
        var clone = safeJsonClone(input);
        if (!clone) return { ok: false, reason: "Capture must be JSON-serializable before privacy review.", findings: [] };
        var findings = [];
        var sourceToolId = String(clone.sourceToolId || "").trim();
        var privacy = contract && contract.privacy || {};
        var registered = isSafeRegistryKey(sourceToolId) ? registeredCaptureSanitizers[sourceToolId] : null;
        if (privacy.sanitizerRequired === true && (!registered || registered.id !== privacy.sanitizerId)) return { ok: false, reason: "Required sanitizer " + String(privacy.sanitizerId || "") + " is not registered for " + sourceToolId + ".", findings: [] };
        if (registered && (!privacy.sanitizerId || registered.id === privacy.sanitizerId)) {
          try {
            clone = safeJsonClone(registered.sanitize(clone));
            if (!clone) throw new Error("sanitizer returned a non-serializable value");
            findings.push({ code: "tool_sanitizer_applied", count: 1, sanitizerId: registered.id });
          } catch (_) {
            return { ok: false, reason: "The registered capture sanitizer failed.", findings: [] };
          }
        }
        var scanClone = safeJsonClone(clone) || {};
        delete scanClone.integrationContract;
        var serialized = JSON.stringify(scanClone);
        var secretPattern = /(?:\bsk-[A-Za-z0-9_-]{20,}\b|\bAIza[A-Za-z0-9_-]{20,}\b|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{20,}\b|\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|authorization\s*:\s*bearer\s+[A-Za-z0-9._~-]{12,})/i;
        if (secretPattern.test(serialized)) return { ok: false, reason: "Capture blocked because it appears to contain a credential or private key.", findings: [{ code: "secret_detected", count: 1 }] };
        if (privacy.directIdentifiersAllowed !== true) {
          var directIdentifierPattern = /(?:\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\b\d{3}-\d{2}-\d{4}\b|\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b)/i;
          if (directIdentifierPattern.test(serialized)) return { ok: false, reason: "Capture blocked because direct contact or identity information was detected.", findings: [{ code: "direct_identifier_detected", count: 1 }] };
        }
        if (privacy.sequenceLikeTextAllowed !== true) {
          var sequenceCount = 0;
          clone = transformCaptureStrings(clone, function(text, keyName) {
            if (keyName && /(?:url|uri|href|fingerprint|id|hash|spdx|doi)$/i.test(keyName)) return text;
            return String(text).replace(/\b[ACGTUN]{40,}\b/gi, function() {
              sequenceCount++;
              return "[nucleic-acid sequence omitted]";
            }).replace(/\b[ACDEFGHIKLMNPQRSTVWY]{40,}\b/gi, function() {
              sequenceCount++;
              return "[protein sequence omitted]";
            });
          }, 0, "");
          if (sequenceCount) findings.push({ code: "sequence_like_text_redacted", count: sequenceCount });
        }
        return { ok: true, value: clone, findings };
      }
      function simpleCaptureHash(text) {
        var hash = 2166136261;
        for (var i = 0; i < text.length; i++) {
          hash ^= text.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return ("00000000" + (hash >>> 0).toString(16)).slice(-8);
      }
      function captureFingerprint(artifact) {
        var basis = [artifact.sourceToolId, artifact.title, artifact.summary, artifact.provenance && artifact.provenance.sourceRecordId, JSON.stringify(artifact.data || {})].join("|");
        return simpleCaptureHash(basis);
      }
      function normalizeReproducibilityReceipt(input, capture, contract) {
        var src = isPlainRecord(input) ? input : {};
        var required = contract && contract.reproducibility && Array.isArray(contract.reproducibility.requiredFields) ? contract.reproducibility.requiredFields.slice() : ["softwareVersion", "sourceRecordId", "parameters", "randomSeed", "limitations"];
        var receipt = {
          schemaVersion: 1,
          software: {
            name: String(src.softwareName || capture.sourceToolName || capture.sourceToolId || "").slice(0, 120),
            version: String(src.softwareVersion || capture.sourceToolVersion || "").slice(0, 80)
          },
          sourceRecordId: String(src.sourceRecordId || capture.sourceRecordId || "").slice(0, 180),
          sourceDatabase: String(src.sourceDatabase || "").slice(0, 160),
          datasetVersion: String(src.datasetVersion || "").slice(0, 120),
          parameters: isPlainRecord(src.parameters) ? safeJsonClone(src.parameters) : {},
          randomSeed: src.randomSeed === void 0 || src.randomSeed === null ? "" : String(src.randomSeed).slice(0, 120),
          transformations: Array.isArray(src.transformations) ? src.transformations.map(function(x) {
            return String(x).slice(0, 300);
          }).slice(0, 30) : [],
          limitations: Array.isArray(src.limitations) ? src.limitations.map(function(x) {
            return String(x).slice(0, 500);
          }).slice(0, 20) : [],
          recordedAt: String(src.recordedAt || capture.generatedAt || (/* @__PURE__ */ new Date()).toISOString()).slice(0, 80),
          requiredFields: required
        };
        var missing = [];
        required.forEach(function(field) {
          if (field === "softwareVersion" && !receipt.software.version) missing.push(field);
          else if (field === "sourceRecordId" && !receipt.sourceRecordId) missing.push(field);
          else if (field === "parameters" && !Object.prototype.hasOwnProperty.call(src, "parameters")) missing.push(field);
          else if (field === "randomSeed" && !Object.prototype.hasOwnProperty.call(src, "randomSeed")) missing.push(field);
          else if (field === "limitations" && !receipt.limitations.length) missing.push(field);
          else if (field === "datasetVersion" && !receipt.datasetVersion) missing.push(field);
          else if (field === "transformations" && !receipt.transformations.length) missing.push(field);
        });
        receipt.missingFields = missing;
        receipt.status = missing.length ? "partial" : "complete";
        return receipt;
      }
      function assessResearchArtifactIntegration(artifact) {
        var issues = [];
        var contract = artifact && artifact.integrationContract;
        if (!contract) issues.push({ severity: "review", code: artifact && artifact.integrationContractStatus === "legacy" ? "legacy_integration" : "unregistered_tool", message: artifact && artifact.integrationContractStatus === "legacy" ? _alloE2T("research_hub.integration.legacy_capture", "Legacy capture: original contract metadata was not recorded.") : _alloE2T("research_hub.integration.no_contract", "No versioned AlloFlow integration contract is attached.") });
        else {
          var checked = validateToolIntegrationContract(contract);
          if (!checked.ok) issues.push({ severity: artifact && artifact.integrationContractStatus === "legacy_contract" ? "review" : "action", code: artifact && artifact.integrationContractStatus === "legacy_contract" ? "legacy_contract_metadata" : "invalid_contract", message: checked.issues.join("; ") });
          if (!contract.license || !String(contract.license.name || contract.license.spdx || "").trim()) issues.push({ severity: "action", code: "missing_license", message: _alloE2T("research_hub.integration.missing_license", "Tool license metadata is missing.") });
          if (!contract.citation || !String(contract.citation.text || "").trim()) issues.push({ severity: "action", code: "missing_citation", message: _alloE2T("research_hub.integration.missing_citation", "Tool citation guidance is missing.") });
          var reviewAfterMs = Date.parse(String(contract.reviewAfter || ""));
          if (!isFinite(reviewAfterMs)) issues.push({ severity: "review", code: "missing_freshness_review", message: _alloE2T("research_hub.integration.missing_review_date", "No valid integration review date is declared.") });
          else if (reviewAfterMs < Date.now()) issues.push({ severity: "review", code: "integration_review_overdue", message: _alloE2T("research_hub.integration.review_overdue", "The integration metadata review is overdue.") });
        }
        var receipt = artifact && artifact.reproducibilityReceipt;
        if (!receipt) issues.push({ severity: "review", code: "missing_reproducibility_receipt", message: _alloE2T("research_hub.integration.missing_receipt", "No reproducibility receipt is attached.") });
        else if (receipt.status !== "complete") issues.push({ severity: "review", code: "partial_reproducibility_receipt", message: _alloE2T("research_hub.integration.missing_receipt_fields", "Missing reproducibility fields: {fields}", { fields: (Array.isArray(receipt.missingFields) ? receipt.missingFields : []).join(", ") }) });
        if (artifact && artifact.acceptedAt && !String(artifact.learnerNote || artifact.legacyContextNote || "").trim()) issues.push({ severity: "action", code: "missing_learner_interpretation", message: _alloE2T("research_hub.integration.missing_interpretation", "The learner has not explained what this output means.") });
        if (artifact && artifact.acceptedAt && !String(artifact.uncertaintyNote || "").trim()) issues.push({ severity: "review", code: "missing_uncertainty_note", message: _alloE2T("research_hub.integration.missing_uncertainty", "No uncertainty or limitation note was recorded.") });
        return { status: issues.some(function(x) {
          return x.severity === "action";
        }) ? "action_needed" : issues.length ? "needs_review" : "healthy", issues };
      }
      function summarizeIntegrationHealth(artifacts) {
        var rows = (Array.isArray(artifacts) ? artifacts : []).filter(Boolean).map(function(artifact) {
          return { artifact, health: assessResearchArtifactIntegration(artifact) };
        });
        return {
          total: rows.length,
          healthy: rows.filter(function(row) {
            return row.health.status === "healthy";
          }).length,
          needsReview: rows.filter(function(row) {
            return row.health.status === "needs_review";
          }).length,
          actionNeeded: rows.filter(function(row) {
            return row.health.status === "action_needed";
          }).length,
          rows
        };
      }
      function buildInquiryAudit(journal) {
        var j = journal && typeof journal === "object" ? journal : {};
        var issues = [];
        var add = function(severity, code, message, count) {
          issues.push({ severity, code, message, count: count || 1 });
        };
        var claims = (Array.isArray(j.claims) ? j.claims : []).filter(function(c) {
          return c && typeof c === "object";
        });
        var links = (Array.isArray(j.claimEvidenceLinks) ? j.claimEvidenceLinks : []).filter(function(l) {
          return l && typeof l === "object";
        });
        var isSupportingLink = function(link) {
          var rel = String(link.relationship || link.relation || "").trim().toLowerCase();
          return !rel || rel === "supports";
        };
        var unsupported = claims.filter(function(claim) {
          return !links.some(function(link) {
            if (!isSupportingLink(link)) return false;
            return link.claimId === claim.id || link.claim === claim.id || link.claim && link.claim.id === claim.id || claim.text && link.claim === claim.text;
          });
        });
        if (unsupported.length) add("action", "unsupported_claims", unsupported.length + " claim(s) do not have an explicit evidence-and-warrant link.", unsupported.length);
        var sources = (Array.isArray(j.sources) ? j.sources : []).filter(function(s) {
          return s && typeof s === "object";
        });
        var hp = j.humanitiesPosition && typeof j.humanitiesPosition === "object" ? j.humanitiesPosition : null;
        if (hp) {
          var hpHasLink = links.some(function(link) {
            if (!isSupportingLink(link)) return false;
            var target = link.claimId || link.claim && link.claim.id || link.claim;
            if (!target) return !claims.length;
            return target === "humanitiesPosition" || hp.id && target === hp.id || hp.text && target === hp.text || !claims.length;
          }) || sources.some(function(source) {
            var ctx = source.humanitiesContext || {};
            return ctx.inquiryRelationship === "supports" && (!source.sift || source.sift.tier !== "failed_SIFT" && source.sift.tier !== "unvetted");
          });
          if (!hpHasLink) add("action", "position_without_warrant", "The humanities position has no explicit evidence-and-warrant link.");
        }
        var unsupportedDesignClaims = (Array.isArray(j.designClaims) ? j.designClaims : []).filter(function(claim) {
          return claim && typeof claim === "object" && !(Array.isArray(claim.claimEvidenceRunIds) && claim.claimEvidenceRunIds.length) && !(Array.isArray(claim.constraintRefs) && claim.constraintRefs.length);
        });
        if (unsupportedDesignClaims.length) add("action", "unsupported_design_claims", unsupportedDesignClaims.length + " design claim(s) lack test-run evidence or constraint references.", unsupportedDesignClaims.length);
        var referencedIds = [];
        links.forEach(function(link) {
          var allIds = (Array.isArray(link.evidenceIds) ? link.evidenceIds : []).concat(Array.isArray(link.counterEvidenceIds || link.counterevidenceIds) ? link.counterEvidenceIds || link.counterevidenceIds : []);
          allIds.forEach(function(id) {
            if (referencedIds.indexOf(id) === -1) referencedIds.push(id);
          });
        });
        var failedReferenced = sources.filter(function(source) {
          return referencedIds.indexOf(source.id) !== -1 && source.sift && (source.sift.tier === "failed_SIFT" || source.sift.tier === "unvetted");
        });
        if (failedReferenced.length) add("action", "unvetted_linked_sources", failedReferenced.length + " linked source(s) are unvetted or failed SIFT.", failedReferenced.length);
        var humanitiesMethod = ["humanistic_interpretation", "community_qualitative", "civic_policy", "creative_cultural"].indexOf(j.activeMethodPack) !== -1;
        var humanitiesWork = j.activeLane === "humanities" || humanitiesMethod || hp || Array.isArray(j.compositions) && j.compositions.length || Array.isArray(j.framings) && j.framings.length;
        if (humanitiesWork && sources.length) {
          var contextMissing = sources.filter(function(source) {
            var context = source.humanitiesContext || {};
            return !context.relationshipType || !String(context.historicalContext || "").trim();
          });
          if (contextMissing.length) add("review", "source_context_gaps", contextMissing.length + " source(s) lack a relationship type or historical/context note.", contextMissing.length);
          var counterSources = sources.filter(function(source) {
            var relationship = (source.humanitiesContext || {}).inquiryRelationship;
            return relationship === "challenges" || relationship === "complicates";
          });
          if ((claims.length || hp) && sources.length > 1 && !counterSources.length) add("review", "no_counterevidence_relationship", "No source is marked as challenging or complicating the current position.");
          if ((Array.isArray(j.framings) ? j.framings : []).length < 2 && (claims.length || hp)) add("review", "missing_counterinterpretation", "The position has not yet been tested against at least two framings.");
        }
        var artifacts = (Array.isArray(j.capturedArtifacts) ? j.capturedArtifacts : []).filter(function(a) {
          return a && typeof a === "object";
        });
        var uninterpreted = artifacts.filter(function(artifact) {
          return !String(artifact.learnerNote || artifact.legacyContextNote || "").trim();
        });
        if (uninterpreted.length) add("action", "uninterpreted_tool_outputs", uninterpreted.length + " tool artifact(s) lack learner interpretation.", uninterpreted.length);
        var partialReceipts = artifacts.filter(function(artifact) {
          return !artifact.reproducibilityReceipt || artifact.reproducibilityReceipt.status !== "complete";
        });
        if (partialReceipts.length) add("review", "partial_reproducibility", partialReceipts.length + " tool artifact(s) have incomplete reproducibility receipts.", partialReceipts.length);
        var evidenceGraphAudit = buildEvidenceGraph(j);
        var missingGraphWarrants = (evidenceGraphAudit.diagnostics || []).filter(function(item) {
          return item && item.code === "missing_graph_warrant";
        });
        if (missingGraphWarrants.length) add("action", "missing_evidence_warrants", missingGraphWarrants.length + " supporting evidence relationship(s) need an explanatory warrant.", missingGraphWarrants.length);
        var unlinkedGraphEvidence = (evidenceGraphAudit.diagnostics || []).filter(function(item) {
          return item && item.code === "unlinked_graph_evidence";
        });
        if (unlinkedGraphEvidence.length) add("review", "unlinked_evidence", unlinkedGraphEvidence.length + " evidence item(s) are recorded but not connected to a claim or position.", unlinkedGraphEvidence.length);
        var counts = {
          action: issues.filter(function(x) {
            return x.severity === "action";
          }).length,
          review: issues.filter(function(x) {
            return x.severity === "review";
          }).length,
          note: issues.filter(function(x) {
            return x.severity === "note";
          }).length
        };
        return { status: counts.action ? "action_needed" : counts.review ? "review_recommended" : "ready", counts, issues, generatedAt: Date.now() };
      }
      function researchAlloDate(value) {
        if (typeof value === "number" && isFinite(value)) return value;
        var parsed = Date.parse(String(value == null ? "" : value));
        return isFinite(parsed) ? parsed : null;
      }
      function researchAlloRecordDate(record) {
        if (!record || typeof record !== "object") return null;
        return researchAlloDate(record.ts || record.createdAt || record.startedAt || record.acceptedAt || record.generatedAt || record.queuedAt || record.updatedAt);
      }
      function researchAlloClip(value, max) {
        return String(value == null ? "" : value).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max || 120);
      }
      function researchAlloRowsInWindow(records, range, nowMs) {
        var days = range === "30d" ? 30 : range === "90d" ? 90 : null;
        var cutoff = days == null ? -Infinity : nowMs - days * 864e5;
        var excludedUndated = 0;
        var rows = (Array.isArray(records) ? records : []).filter(function(record) {
          if (days == null) return true;
          var timestamp = researchAlloRecordDate(record);
          if (timestamp == null) {
            excludedUndated += 1;
            return false;
          }
          return timestamp >= cutoff && timestamp <= nowMs + 864e5;
        });
        return { rows, excludedUndated };
      }
      function researchAlloMonth(record) {
        var timestamp = researchAlloRecordDate(record);
        if (timestamp == null) return "";
        try {
          return new Date(timestamp).toISOString().slice(0, 7);
        } catch (_) {
          return "";
        }
      }
      function researchAlloCode(prefix, index) {
        return prefix + String(index + 1).padStart(3, "0");
      }
      function researchAlloCountMap(items) {
        var result = /* @__PURE__ */ Object.create(null);
        (Array.isArray(items) ? items : []).forEach(function(item) {
          var key = researchAlloClip(item || "unknown", 60) || "unknown";
          result[key] = (result[key] || 0) + 1;
        });
        return result;
      }
      function buildResearchHubAlloSheetEnvelope(source, options) {
        var input = source || {};
        var journal = input.journal || {};
        var opts = options || {};
        var createdAt = String(opts.createdAt || (/* @__PURE__ */ new Date()).toISOString());
        var nowMs = researchAlloDate(createdAt);
        if (nowMs == null) nowMs = Date.now();
        var dateRange = ["30d", "90d", "all"].indexOf(opts.dateRange) !== -1 ? opts.dateRange : "90d";
        var selected = Object.assign({ overview: true, claims: true, evidence: true, provenance: true }, opts.datasets || {});
        var graph = input.graph || buildEvidenceGraph(journal);
        var audit = input.audit || buildInquiryAudit(journal);
        var claims = [];
        (Array.isArray(journal.claims) ? journal.claims : []).forEach(function(claim) {
          claims.push({ record: claim, key: "claim:" + String(claim && (claim.id || claim.text || claims.length)), type: "claim" });
        });
        (Array.isArray(journal.designClaims) ? journal.designClaims : []).forEach(function(claim) {
          claims.push({ record: claim, key: "design-claim:" + String(claim && (claim.id || claim.text || claims.length)), type: "design_claim" });
        });
        if (journal.humanitiesPosition && typeof journal.humanitiesPosition === "object") claims.push({ record: journal.humanitiesPosition, key: "humanities-position:" + String(journal.humanitiesPosition.id || journal.humanitiesPosition.text || claims.length), type: "humanities_position" });
        var evidence = [];
        (Array.isArray(journal.sources) ? journal.sources : []).forEach(function(record) {
          evidence.push({ record, key: "source:" + String(record && (record.id || record.citation || evidence.length)), type: "source" });
        });
        (Array.isArray(journal.evidenceCards) ? journal.evidenceCards : []).forEach(function(record) {
          evidence.push({ record, key: "evidence:" + String(record && (record.id || record.text || evidence.length)), type: "evidence" });
        });
        (Array.isArray(journal.capturedArtifacts) ? journal.capturedArtifacts : []).forEach(function(record) {
          evidence.push({ record, key: "tool-artifact:" + String(record && (record.id || record.title || evidence.length)), type: "tool_artifact" });
        });
        (Array.isArray(journal.testRun) ? journal.testRun : []).forEach(function(record) {
          evidence.push({ record, key: "test-result:" + String(record && (record.id || record.criterionId || evidence.length)), type: "test_result" });
        });
        (Array.isArray(journal.modelSnapshots) ? journal.modelSnapshots : []).forEach(function(record) {
          evidence.push({ record, key: "model:" + String(record && (record.id || record.title || evidence.length)), type: "model" });
        });
        var relationships = Array.isArray(journal.claimEvidenceLinks) ? journal.claimEvidenceLinks : [];
        var claimWindow = researchAlloRowsInWindow(claims.map(function(item) {
          return item.record;
        }), dateRange, nowMs);
        var evidenceWindow = researchAlloRowsInWindow(evidence.map(function(item) {
          return item.record;
        }), dateRange, nowMs);
        var relationshipWindow = researchAlloRowsInWindow(relationships, dateRange, nowMs);
        var selectedClaims = claims.filter(function(item) {
          return claimWindow.rows.indexOf(item.record) !== -1;
        });
        var selectedEvidence = evidence.filter(function(item) {
          return evidenceWindow.rows.indexOf(item.record) !== -1;
        });
        var claimByKey = /* @__PURE__ */ Object.create(null);
        selectedClaims.forEach(function(item, index) {
          claimByKey[item.key] = researchAlloCode("C", index);
        });
        var evidenceByKey = /* @__PURE__ */ Object.create(null);
        selectedEvidence.forEach(function(item, index) {
          evidenceByKey[item.key] = researchAlloCode("E", index);
        });
        function findClaimKey(link) {
          var id = link && (link.claimId || link.claim && link.claim.id || (typeof link.claim === "string" ? link.claim : ""));
          var keyStr = String(id || "").trim();
          if (!keyStr) return null;
          var byId = selectedClaims.filter(function(item) {
            var recId = item.record && item.record.id != null ? String(item.record.id).trim() : "";
            return recId && recId === keyStr;
          })[0];
          if (byId) return byId;
          return selectedClaims.filter(function(item) {
            var recText = item.record && item.record.text != null ? String(item.record.text).trim() : "";
            return recText && recText === keyStr;
          })[0] || null;
        }
        function evidenceKeyForId(id) {
          var keyStr = String(id || "").trim();
          if (!keyStr) return null;
          return selectedEvidence.filter(function(item) {
            var recId = item.record && item.record.id != null ? String(item.record.id).trim() : "";
            return recId && recId === keyStr;
          })[0] || null;
        }
        var claimRows = selectedClaims.map(function(item, index) {
          var links = relationshipWindow.rows.filter(function(link) {
            return findClaimKey(link) === item;
          });
          var relationshipTypes = [];
          var warrantCount = 0;
          var evidenceCount = 0;
          links.forEach(function(link) {
            var relation = researchAlloClip(link.relationship || link.relation || "supports", 40) || "supports";
            relationshipTypes.push(relation);
            if (String(link.warrant || "").trim()) warrantCount += 1;
            evidenceCount += (Array.isArray(link.evidenceIds) ? link.evidenceIds.length : 0) + (Array.isArray(link.counterEvidenceIds || link.counterevidenceIds) ? (link.counterEvidenceIds || link.counterevidenceIds).length : 0);
          });
          return { id: "research-claim-" + (index + 1), values: {
            claim_code: claimByKey[item.key] || researchAlloCode("C", index),
            claim_type: item.type,
            created_month: researchAlloMonth(item.record),
            statement_present: !!String(item.record && (item.record.text || item.record.label || "")).trim(),
            evidence_link_count: evidenceCount,
            relationship_count: links.length,
            support_link_count: relationshipTypes.filter(function(type) {
              return type === "supports";
            }).length,
            complicate_link_count: relationshipTypes.filter(function(type) {
              return type === "complicates";
            }).length,
            contradict_link_count: relationshipTypes.filter(function(type) {
              return type === "contradicts";
            }).length,
            warrant_present: warrantCount > 0,
            method_pack: researchAlloClip(item.record && item.record.methodPackId || journal.activeMethodPack, 80),
            inquiry_episode_present: !!(item.record && item.record.inquiryEpisodeId),
            privacy_status: "text and stable IDs excluded"
          } };
        });
        var evidenceRows = selectedEvidence.map(function(item, index) {
          var linked = [];
          var relationTypes = [];
          relationshipWindow.rows.forEach(function(link) {
            var ids = (Array.isArray(link.evidenceIds) ? link.evidenceIds : []).concat(Array.isArray(link.counterEvidenceIds || link.counterevidenceIds) ? link.counterEvidenceIds || link.counterevidenceIds : []);
            if (ids.some(function(id) {
              return evidenceKeyForId(id) === item;
            })) {
              var claim = findClaimKey(link);
              if (claim && linked.indexOf(claim) === -1) linked.push(claim);
              relationTypes.push(researchAlloClip(link.relationship || link.relation || "supports", 40) || "supports");
            }
          });
          var record = item.record || {};
          var receipt = record.reproducibilityReceipt || {};
          var integration = record.integrationHealth || {};
          return { id: "research-evidence-" + (index + 1), values: {
            evidence_code: evidenceByKey[item.key] || researchAlloCode("E", index),
            evidence_type: item.type,
            created_month: researchAlloMonth(record),
            linked_claim_count: linked.length,
            relationship_types: Object.keys(researchAlloCountMap(relationTypes)).join(", "),
            tag_present: !!String(record.tag || "").trim(),
            citation_present: !!String(record.citation || "").trim(),
            approved_summary_present: !!String(record.summary || record.text || "").trim(),
            reproducibility_status: researchAlloClip(receipt.status || "not_recorded", 40),
            integration_status: researchAlloClip(integration.status || record.integrationContractStatus || "not_recorded", 40),
            privacy_review_status: record.privacyFindings && record.privacyFindings.length ? "review_findings" : "no_exported_content",
            privacy_status: "content, files, notes, citations, and stable IDs excluded"
          } };
        });
        var families = [
          { label: "sources", records: Array.isArray(journal.sources) ? journal.sources : [], provenance: function(record) {
            return !!(record && (record.citation || record.sourceUrl || record.humanitiesContext));
          }, review: function(record) {
            return !!(record && record.sift && ["failed_SIFT", "unvetted"].indexOf(record.sift.tier) !== -1);
          } },
          { label: _alloE2T("research_hub.ui.tool_artifacts", "tool artifacts"), records: Array.isArray(journal.capturedArtifacts) ? journal.capturedArtifacts : [], provenance: function(record) {
            return !!(record && (record.provenance || record.integrationContract));
          }, review: function(record) {
            return !!(record && (!record.reproducibilityReceipt || record.reproducibilityReceipt.status !== "complete"));
          } },
          { label: _alloE2T("research_hub.ui.inquiry_episodes", "inquiry episodes"), records: Array.isArray(journal.inquiryEpisodes) ? journal.inquiryEpisodes : [], provenance: function(record) {
            return !!(record && (record.methodPackId || record.laneId));
          }, review: function() {
            return false;
          } },
          { label: _alloE2T("research_hub.ui.evidence_relationships", "evidence relationships"), records: relationshipWindow.rows, provenance: function(record) {
            return !!(record && (record.warrant || record.methodPackId || record.inquiryEpisodeId));
          }, review: function(record) {
            return !(record && String(record.warrant || "").trim());
          } }
        ];
        var provenanceRows = [];
        families.forEach(function(family, index) {
          var selectedRecords = researchAlloRowsInWindow(family.records, dateRange, nowMs).rows;
          var withProvenance = selectedRecords.filter(family.provenance).length;
          var needsReview = selectedRecords.filter(family.review).length;
          provenanceRows.push({ id: "research-provenance-" + (index + 1), values: {
            record_family: family.label,
            record_count: selectedRecords.length,
            provenance_present_count: withProvenance,
            provenance_missing_count: selectedRecords.length - withProvenance,
            needs_review_count: needsReview,
            privacy_status: "status and counts only; record identifiers excluded"
          } });
        });
        var windowedSources = researchAlloRowsInWindow(Array.isArray(journal.sources) ? journal.sources : [], dateRange, nowMs).rows;
        var windowedArtifacts = researchAlloRowsInWindow(Array.isArray(journal.capturedArtifacts) ? journal.capturedArtifacts : [], dateRange, nowMs).rows;
        var windowedIntegration = dateRange === "all" && input.integrationHealth ? input.integrationHealth : summarizeIntegrationHealth(windowedArtifacts);
        var overviewValues = {
          date_range: dateRange,
          inquiry_status: researchAlloClip(journal.activeLane ? "active_inquiry" : "not_started", 40),
          active_lane: researchAlloClip(journal.activeLane, 80),
          active_method_pack: researchAlloClip(journal.activeMethodPack, 80),
          question_present: !!String(journal.questionTitle || "").trim(),
          claim_count: selectedClaims.length,
          evidence_count: selectedEvidence.length,
          relationship_count: relationshipWindow.rows.length,
          source_count: windowedSources.length,
          captured_artifact_count: selectedEvidence.filter(function(item) {
            return item.type === "tool_artifact";
          }).length,
          graph_status: researchAlloClip(graph.status || "unknown", 40),
          graph_diagnostic_count: Array.isArray(graph.diagnostics) ? graph.diagnostics.length : 0,
          audit_status: researchAlloClip(audit.status || "unknown", 40),
          audit_action_count: audit.counts && audit.counts.action || 0,
          audit_review_count: audit.counts && audit.counts.review || 0,
          integration_healthy_count: (windowedIntegration || {}).healthy || 0,
          integration_review_count: (windowedIntegration || {}).needsReview || 0,
          integration_action_count: (windowedIntegration || {}).actionNeeded || 0,
          privacy_status: "reduced-data copy; learner text, files, citations, notes, and stable identifiers excluded"
        };
        var tableSpecs = [
          { key: "overview", id: "research-overview", title: _alloE2T("research_hub.ui.research_hub_overview", "Research Hub overview"), columns: [
            ["date_range", "Date range", "category"],
            ["inquiry_status", "Inquiry status", "category"],
            ["active_lane", "Active lane", "category"],
            ["active_method_pack", "Active method pack", "category"],
            ["question_present", "Question present", "boolean"],
            ["claim_count", "Claim count", "number"],
            ["evidence_count", "Evidence count", "number"],
            ["relationship_count", "Relationship count", "number"],
            ["source_count", "Source count", "number"],
            ["captured_artifact_count", "Captured artifact count", "number"],
            ["graph_status", "Graph status", "category"],
            ["graph_diagnostic_count", "Graph diagnostic count", "number"],
            ["audit_status", "Audit status", "category"],
            ["audit_action_count", "Audit action count", "number"],
            ["audit_review_count", "Audit review count", "number"],
            ["integration_healthy_count", "Integration healthy count", "number"],
            ["integration_review_count", "Integration review count", "number"],
            ["integration_action_count", "Integration action count", "number"],
            ["privacy_status", "Privacy status", "text"]
          ], rows: [{ id: "research-overview-1", values: overviewValues }] },
          { key: "claims", id: "research-claim-summary", title: _alloE2T("research_hub.ui.research_hub_claim_relationship_summary", "Research Hub claim relationship summary"), columns: [
            ["claim_code", "Claim code", "category"],
            ["claim_type", "Claim type", "category"],
            ["created_month", "Created month", "category"],
            ["statement_present", "Statement present", "boolean"],
            ["evidence_link_count", "Evidence link count", "number"],
            ["relationship_count", "Relationship count", "number"],
            ["support_link_count", "Support links", "number"],
            ["complicate_link_count", "Complicate links", "number"],
            ["contradict_link_count", "Contradict links", "number"],
            ["warrant_present", "Warrant present", "boolean"],
            ["method_pack", "Method pack", "category"],
            ["inquiry_episode_present", "Inquiry episode present", "boolean"],
            ["privacy_status", "Privacy status", "text"]
          ], rows: claimRows, sourceRowCount: claims.length },
          { key: "evidence", id: "research-evidence-summary", title: _alloE2T("research_hub.ui.research_hub_evidence_metadata_summary", "Research Hub evidence metadata summary"), columns: [
            ["evidence_code", "Evidence code", "category"],
            ["evidence_type", "Evidence type", "category"],
            ["created_month", "Created month", "category"],
            ["linked_claim_count", "Linked claim count", "number"],
            ["relationship_types", "Relationship types", "text"],
            ["tag_present", "Tag present", "boolean"],
            ["citation_present", "Citation present", "boolean"],
            ["approved_summary_present", "Approved summary present", "boolean"],
            ["reproducibility_status", "Reproducibility status", "category"],
            ["integration_status", "Integration status", "category"],
            ["privacy_review_status", "Privacy review status", "category"],
            ["privacy_status", "Privacy status", "text"]
          ], rows: evidenceRows, sourceRowCount: evidence.length },
          { key: "provenance", id: "research-provenance-summary", title: _alloE2T("research_hub.ui.research_hub_provenance_and_receipt_summary", "Research Hub provenance and receipt summary"), columns: [
            ["record_family", "Record family", "category"],
            ["record_count", "Record count", "number"],
            ["provenance_present_count", "Provenance present count", "number"],
            ["provenance_missing_count", "Provenance missing count", "number"],
            ["needs_review_count", "Needs review count", "number"],
            ["privacy_status", "Privacy status", "text"]
          ], rows: provenanceRows }
        ];
        var tables = tableSpecs.filter(function(spec) {
          return selected[spec.key] !== false;
        }).map(function(spec) {
          return { id: spec.id, title: spec.title, columns: spec.columns.map(function(column) {
            return { key: column[0], label: column[1], type: column[2] };
          }), rows: spec.rows, sourceRowCount: spec.sourceRowCount == null ? spec.rows.length : spec.sourceRowCount };
        });
        var excludedUndated = claimWindow.excludedUndated + evidenceWindow.excludedUndated + relationshipWindow.excludedUndated;
        return {
          kind: "alloflow.tabular.v1",
          version: 1,
          source: { tool: "research-hub", label: _alloE2T("research_hub.ui.research_hub", "Research Hub"), version: "1" },
          title: _alloE2T("research_hub.ui.research_hub_evidence_metadata_summary", "Research Hub evidence metadata summary"),
          createdAt,
          classification: { level: "sensitive-education-data", studentIdentifierIncluded: false, freeTextNotesIncluded: false },
          privacy: { scope: "educator-selected", identifierIncluded: false, reducedData: true, notesIncluded: false, transferEnablesAI: false },
          tables,
          provenance: { dateRange, selectedDatasets: tableSpecs.filter(function(spec) {
            return selected[spec.key] !== false;
          }).map(function(spec) {
            return spec.key;
          }), excludedUndatedCount: excludedUndated, privacyStatus: "reduced-data copy", exclusions: ["claim text", "evidence text", "citations", "files", "notes", "stable record identifiers", "learner interpretation", "credentials"] },
          capabilities: { writeBack: false, aiEnabled: false, transferEnablesAI: false },
          metadata: { dateRange, tableCount: tables.length, excludedUndatedCount: excludedUndated, privacyStatus: "reduced-data copy" }
        };
      }
      function formatCslReference(entry) {
        if (!entry || typeof entry !== "object") return { text: "", missing: ["title"] };
        var authors = Array.isArray(entry.author) ? entry.author.map(function(a) {
          if (!a || typeof a !== "object") return "";
          if (a.literal) return String(a.literal).trim();
          return [a.family, a.given].filter(Boolean).join(", ").trim();
        }).filter(Boolean) : [];
        var year = entry.issued && Array.isArray(entry.issued["date-parts"]) && entry.issued["date-parts"][0] && entry.issued["date-parts"][0][0] != null ? String(entry.issued["date-parts"][0][0]) : "";
        var title = String(entry.title || "").trim();
        var publisher = String(entry.publisher || entry["container-title"] || "").trim();
        var url = safeResearchHttpUrl(entry.URL || "");
        var missing = [];
        if (!authors.length && !publisher) missing.push(_alloE2T("research_hub.ui.citation_missing_author", "author or organization"));
        if (!year) missing.push(_alloE2T("research_hub.ui.citation_missing_year", "year"));
        if (!url) missing.push(_alloE2T("research_hub.ui.citation_missing_url", "URL"));
        var lead = authors.length ? authors.join("; ") : publisher || _alloE2T("research_hub.ui.citation_unknown_author", "Author/organization not recorded");
        var parts = [
          lead + (year ? " (" + year + ")." : " (" + _alloE2T("research_hub.ui.citation_nd", "n.d.") + ")."),
          (title || _alloE2T("research_hub.ui.citation_untitled", "Untitled source")) + "."
        ];
        if (publisher && authors.length) parts.push(publisher + ".");
        if (url) parts.push(url);
        return { text: parts.join(" "), missing, url };
      }
      function buildInquiryPortfolioMarkdown(journal, graph, audit) {
        var j = journal && typeof journal === "object" ? journal : {};
        var g = graph && typeof graph === "object" ? graph : buildEvidenceGraph(j);
        var a = audit && typeof audit === "object" ? audit : buildInquiryAudit(j);
        var clean = function(val) {
          return _scrubResearchPii(String(val == null ? "" : val)).replace(/\r?\n+/g, " ").trim();
        };
        var pack = methodPackById(j.activeMethodPack);
        var devInfo = DEV_LEVELS.filter(function(l) {
          return l.key === j.devLevel;
        })[0] || { long: j.devLevel || "6_8" };
        var lines = [];
        lines.push("# " + (clean(j.questionTitle) || "AlloFlow Inquiry Portfolio"));
        lines.push("");
        lines.push("- **Exported:** " + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
        lines.push("- **Reading level:** " + clean(devInfo.long));
        lines.push("- **Active approach:** " + clean(pack ? pack.label : j.activeLane || "Not yet selected"));
        lines.push("- **Revisions & loop-backs:** " + ((j.modelSnapshots || []).length + (j.buildLog || []).length + (j.framings || []).length) + " versions \xB7 " + (j.loopBacks || []).length + " loop-back(s)");
        lines.push("");
        var claimViews = Array.isArray(g.claimViews) ? g.claimViews : [];
        lines.push("## Claims & Evidence Relationships (" + claimViews.length + ")");
        if (!claimViews.length) {
          lines.push("_No claims, design claims, or humanities positions recorded yet._");
        } else {
          claimViews.forEach(function(view, idx) {
            lines.push("");
            lines.push("### " + (idx + 1) + ". " + clean(view.claim && view.claim.label));
            if (!view.relationships || !view.relationships.length) {
              lines.push("- _No explicit evidence relationships linked yet._");
            } else {
              view.relationships.forEach(function(row) {
                var rel = row.edge && row.edge.type ? row.edge.type : "related";
                var ev = clean(row.evidence && row.evidence.label);
                var warrant = clean(row.edge && row.edge.warrant);
                lines.push("- **" + rel + "** <- " + ev + (warrant ? " \u2014 _Warrant:_ " + warrant : " \u2014 _(warrant needed)_"));
              });
            }
          });
        }
        lines.push("");
        var citations = buildCslJson(j);
        lines.push("## References & Provenance (" + citations.length + ")");
        if (!citations.length) {
          lines.push("_No sources or tool artifacts logged yet._");
        } else {
          citations.forEach(function(entry, idx) {
            var fmt = formatCslReference(entry);
            lines.push(idx + 1 + ". " + clean(fmt.text) + (fmt.missing.length ? " _(Missing: " + fmt.missing.join(", ") + ")_" : ""));
          });
        }
        lines.push("");
        lines.push("## Reasoning & Evidence Check");
        if (!a.issues || !a.issues.length) {
          lines.push("- All recorded claims, sources, and tool captures passed structural reasoning checks.");
        } else {
          a.issues.forEach(function(issue) {
            lines.push("- **" + (issue.severity === "action" ? "Address" : "Review") + ":** " + clean(issue.message));
          });
        }
        lines.push("");
        lines.push("_Generated locally by AlloFlow Research & Inquiry Hub. Direct identifiers scrubbed where detected; review before sharing._");
        return lines.join("\n");
      }
      function buildEthicsSelfCheck(journal, audit) {
        var j = journal && typeof journal === "object" ? journal : {};
        var dev = j.devLevel || "6_8";
        var young = dev === "k2" || dev === "3_5";
        var sources = (Array.isArray(j.sources) ? j.sources : []).filter(Boolean);
        var artifacts = (Array.isArray(j.capturedArtifacts) ? j.capturedArtifacts : []).filter(Boolean);
        var unvetted = sources.filter(function(s) {
          return !s.sift || s.sift.tier === "unvetted" || s.sift.tier === "failed_SIFT";
        }).length;
        var uninterpreted = artifacts.filter(function(a) {
          return !String(a.learnerNote || a.legacyContextNote || "").trim();
        }).length;
        var missingUncertainty = artifacts.filter(function(a) {
          return !String(a.uncertaintyNote || "").trim();
        }).length;
        var hasCounter = (Array.isArray(j.claimEvidenceLinks) ? j.claimEvidenceLinks : []).some(function(l) {
          return l && (l.relationship === "contradicts" || l.relationship === "complicates" || Array.isArray(l.counterEvidenceIds) && l.counterEvidenceIds.length);
        }) || sources.some(function(s) {
          var rel = s.humanitiesContext && s.humanitiesContext.inquiryRelationship;
          return rel === "challenges" || rel === "complicates";
        }) || Array.isArray(j.absentVoices) && j.absentVoices.length > 0;
        var aiCalls = j.aiCallCount || 0;
        var authoredCount = (j.evidenceCards || []).length + (j.modelSnapshots || []).length + (j.claims || []).length + (j.designClaims || []).length + (j.compositions || []).length + (j.framings || []).length;
        return [
          {
            id: "source_attribution",
            status: !sources.length ? "open" : unvetted === 0 ? "checked" : "review",
            label: young ? _alloE2T("research_hub.ui.ethics_sources_young", "Check where each source came from before using it") : _alloE2T("research_hub.ui.ethics_sources_older", "Verify and attribute every source (SIFT lateral check)"),
            detail: !sources.length ? _alloE2T("research_hub.ui.ethics_sources_empty", "No outside sources logged yet.") : unvetted === 0 ? _alloE2T("research_hub.ui.ethics_sources_ok", "All {count} logged source(s) have a vetting status recorded.", { count: sources.length }) : _alloE2T("research_hub.ui.ethics_sources_gap", "{count} of {total} source(s) still need verification before relying on them.", { count: unvetted, total: sources.length })
          },
          {
            id: "learner_interpretation",
            status: !artifacts.length ? "open" : uninterpreted === 0 && missingUncertainty === 0 ? "checked" : "review",
            label: young ? _alloE2T("research_hub.ui.ethics_tools_young", "Explain tool results in your own words and note what is still unsure") : _alloE2T("research_hub.ui.ethics_tools_older", "Author your own interpretation and limits for every tool output"),
            detail: !artifacts.length ? _alloE2T("research_hub.ui.ethics_tools_empty", "No cross-tool captures saved yet.") : uninterpreted > 0 ? _alloE2T("research_hub.ui.ethics_tools_uninterpreted", "{count} tool capture(s) still need your own interpretation.", { count: uninterpreted }) : missingUncertainty > 0 ? _alloE2T("research_hub.ui.ethics_tools_uncertainty", "Every capture has an interpretation; {count} still have room for an uncertainty or limit note.", { count: missingUncertainty }) : _alloE2T("research_hub.ui.ethics_tools_ok", "All {count} tool capture(s) include your own interpretation and uncertainty notes.", { count: artifacts.length })
          },
          {
            id: "counter_perspectives",
            status: authoredCount === 0 ? "open" : hasCounter ? "checked" : "review",
            label: young ? _alloE2T("research_hub.ui.ethics_counter_young", "Look for clues or voices that might tell a different story") : _alloE2T("research_hub.ui.ethics_counter_older", "Represent complicating evidence, limits, or missing perspectives"),
            detail: authoredCount === 0 ? _alloE2T("research_hub.ui.ethics_counter_empty", "Add observations or a claim first, then look for what complicates it.") : hasCounter ? _alloE2T("research_hub.ui.ethics_counter_ok", "Complicating evidence, counter-perspectives, or absent voices are recorded.") : _alloE2T("research_hub.ui.ethics_counter_gap", "Consider logging one piece of evidence or perspective that complicates your current idea.")
          },
          {
            id: "ai_authorship",
            status: authoredCount > 0 ? "checked" : "open",
            label: young ? _alloE2T("research_hub.ui.ethics_ai_young", "Keep the main ideas in your own words when using helper questions") : _alloE2T("research_hub.ui.ethics_ai_older", "Distinguish your own authored reasoning from AI coaching questions"),
            detail: _alloE2T("research_hub.ui.ethics_ai_detail", "{authored} learner-authored record(s) logged alongside {ai} AI coaching question(s) this session.", { authored: authoredCount, ai: aiCalls })
          },
          {
            id: "privacy_respect",
            status: "checked",
            label: young ? _alloE2T("research_hub.ui.ethics_privacy_young", "Keep personal details (full names, emails, phone numbers) out of shared notes") : _alloE2T("research_hub.ui.ethics_privacy_older", "Protect privacy by omitting personal identifiers from artifacts and exports"),
            detail: _alloE2T("research_hub.ui.ethics_privacy_detail", "Automated capture privacy checks are active; review exported files before sharing outside class.")
          }
        ];
      }
      function copyResearchText(text) {
        var payload = String(text == null ? "" : text);
        var execFallback = function() {
          var ta = null;
          var prev = typeof document !== "undefined" ? document.activeElement : null;
          try {
            if (typeof document === "undefined" || !document.body) return false;
            ta = document.createElement("textarea");
            ta.value = payload;
            ta.readOnly = true;
            ta.setAttribute("aria-hidden", "true");
            ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
            document.body.appendChild(ta);
            ta.select();
            return !!document.execCommand("copy");
          } catch (_) {
            return false;
          } finally {
            if (ta) {
              try {
                ta.value = "";
                ta.remove();
              } catch (_) {
              }
            }
            if (prev && typeof prev.focus === "function") {
              try {
                prev.focus();
              } catch (_) {
              }
            }
          }
        };
        var tryNativeOrExec = function() {
          if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            return navigator.clipboard.writeText(payload).then(function() {
              return true;
            }).catch(function() {
              return execFallback();
            });
          }
          return Promise.resolve(execFallback());
        };
        if (typeof window !== "undefined" && typeof window.alloCopyText === "function") {
          try {
            var r = window.alloCopyText(payload);
            if (r && typeof r.then === "function") {
              return r.then(function(ok) {
                return ok !== false ? true : tryNativeOrExec();
              }).catch(function() {
                return tryNativeOrExec();
              });
            }
            if (r !== false) return Promise.resolve(true);
          } catch (_) {
          }
        }
        return tryNativeOrExec();
      }
      function EvidenceGraphView(props) {
        var bt = useResearchBionic();
        var graph = props.graph || { nodes: [], edges: [], counts: {}, claimViews: [], diagnostics: [], status: "ready" };
        var _drafts = useState({});
        var drafts = _drafts[0];
        var setDrafts = _drafts[1];
        var relationshipColors = { supports: "#166534", complicates: "#9a3412", contradicts: "#b91c1c", contextualizes: "#1d4ed8" };
        var evidenceNodes = (graph.nodes || []).filter(function(node) {
          return ["source", "evidence", "tool_artifact", "annotation", "test_result", "model"].indexOf(node.type) !== -1;
        });
        var unlinkedCount = (graph.diagnostics || []).filter(function(item) {
          return item.code === "unlinked_graph_evidence";
        }).length;
        var actionCount = (graph.diagnostics || []).filter(function(item) {
          return item.severity === "action";
        }).length;
        var reviewCount = (graph.diagnostics || []).filter(function(item) {
          return item.severity !== "action";
        }).length;
        var integrityIssues = (graph.diagnostics || []).filter(function(item) {
          return ["dangling_graph_reference", "ambiguous_graph_reference", "duplicate_graph_id", "cyclic_graph_provenance"].indexOf(item.code) !== -1;
        });
        var hasClaims = (graph.claimViews || []).length > 0;
        var citationCount = typeof props.citationCount === "number" ? props.citationCount : graph.counts && (graph.counts.source || 0) + (graph.counts.tool_artifact || 0) || 0;
        var warrantPrompt = props.devLevel === "k2" ? _alloE2T("research_hub.ui.warrant_prompt_k2", "Tell how this evidence helps you know.") : props.devLevel === "3_5" ? _alloE2T("research_hub.ui.warrant_prompt_3_5", "Explain how this evidence connects to the idea.") : _alloE2T("research_hub.ui.warrant_prompt_default", "Explain why this evidence bears on the claim, including limits or qualifications.");
        function updateDraft(claimId, patch) {
          setDrafts(function(prev) {
            return Object.assign({}, prev, { [claimId]: Object.assign({}, prev[claimId] || { relationship: "supports", evidenceId: "", warrant: "" }, patch) });
          });
        }
        function submitRelationship(claim, draft) {
          var evidence = evidenceNodes.filter(function(node) {
            return node.id === draft.evidenceId;
          })[0];
          if (!evidence || !String(draft.warrant || "").trim()) return;
          var originalEvidence = draft.originalEvidenceId ? evidenceNodes.filter(function(node) {
            return node.id === draft.originalEvidenceId;
          })[0] || null : null;
          props.onSaveRelationship({ claimNode: claim, evidenceNode: evidence, originalEvidenceNode: originalEvidence, relationship: draft.relationship || "supports", warrant: String(draft.warrant).trim(), edgeId: draft.edgeId || null, originalEdge: draft.originalEdge || null });
          setDrafts(function(prev) {
            var next = Object.assign({}, prev);
            delete next[claim.id];
            return next;
          });
        }
        return /* @__PURE__ */ React.createElement("details", { className: "rh-card", "data-research-evidence-graph": "true", "data-help-key": "research_hub_evidence_workbench", style: { marginTop: "12px", borderRadius: "12px", border: "1px solid " + (graph.status === "ready" && hasClaims ? "#86efac" : graph.status === "action_needed" ? "#fca5a5" : "#fcd34d"), background: "#fff" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", padding: "12px 14px", minHeight: "44px", boxSizing: "border-box", fontSize: "14px", lineHeight: 1.4, fontWeight: 900, color: "#1e293b", background: "linear-gradient(90deg,#f8fafc,#f0fdfa)" } }, _alloE2T("research_hub.ui.evidence_workbench", "Evidence workbench:"), " ", (graph.claimViews || []).length, " ", _alloE2T("research_hub.ui.claim", "claim"), (graph.claimViews || []).length === 1 ? "" : "s", " \xB7 ", (graph.edges || []).filter(function(edge) {
          return ["supports", "complicates", "contradicts", "contextualizes"].indexOf(edge.type) !== -1;
        }).length, " ", _alloE2T("research_hub.ui.reasoning_link_s", "reasoning link(s)")), /* @__PURE__ */ React.createElement("div", { style: { padding: "0 14px 14px" } }, /* @__PURE__ */ React.createElement("p", { style: { margin: "12px 0", fontSize: "13px", lineHeight: 1.55, color: "#475569" } }, bt(_alloE2T("research_hub.ui.connect_evidence_explain_the_warrant_and", "Connect evidence, explain the warrant, and represent support, complication, contradiction, or context. The workbench never infers agreement or grades the argument."))), hasClaims ? /* @__PURE__ */ React.createElement("div", { role: "list", "aria-label": _alloE2T("research_hub.ui.claims_and_their_evidence_relationships", "Claims and their evidence relationships"), style: { display: "grid", gap: "12px" } }, graph.claimViews.map(function(view) {
          var draft = drafts[view.claim.id] || { relationship: "supports", evidenceId: "", warrant: "" };
          return /* @__PURE__ */ React.createElement("article", { key: view.claim.id, className: "rh-subcard", id: "evidence-claim-" + String(view.claim.id || "").replace(/[^a-z0-9_-]/gi, "-"), role: "listitem", "data-evidence-claim-node": view.claim.type, style: { borderRadius: "10px", border: "1px solid #cbd5e1", padding: "12px", background: "#f8fafc" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", gap: "8px", alignItems: "flex-start" } }, /* @__PURE__ */ React.createElement("strong", { style: { fontSize: "14px", lineHeight: 1.45, color: "#0f172a" } }, view.claim.label), /* @__PURE__ */ React.createElement("span", { style: { flex: "0 0 auto", borderRadius: "999px", padding: "3px 8px", background: "#e0e7ff", color: "#4338ca", fontSize: "12px", fontWeight: 900 } }, view.claim.discipline)), view.relationships.length ? /* @__PURE__ */ React.createElement("ul", { style: { margin: "10px 0 0", padding: 0, listStyle: "none", display: "grid", gap: "8px" } }, view.relationships.map(function(row) {
            var relColor = Object.prototype.hasOwnProperty.call(relationshipColors, row.edge.type) ? relationshipColors[row.edge.type] : null;
            return /* @__PURE__ */ React.createElement("li", { key: row.edge.id, className: "rh-subcard", "data-evidence-relationship": row.edge.type, style: { borderInlineStart: "4px solid " + (relColor || "#64748b"), padding: "9px 10px", background: "#fff", fontSize: "13px", lineHeight: 1.5, color: "#334155" } }, /* @__PURE__ */ React.createElement("strong", { style: { color: relColor || "#475569" } }, row.edge.type), " \u2190 " + row.evidence.label, row.edge.warrant ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", color: "#475569" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.warrant", "Warrant:")), " ", row.edge.warrant) : /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", color: "#b91c1c", fontWeight: 800 } }, warrantPrompt), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              updateDraft(view.claim.id, { evidenceId: row.evidence.id, originalEvidenceId: row.evidence.id, originalEdge: row.edge, relationship: row.edge.type, warrant: row.edge.warrant || "", edgeId: row.edge.id });
            }, style: { minHeight: "44px", padding: "7px 11px", borderRadius: "8px", border: "1px solid #64748b", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 800 } }, _alloE2T("research_hub.ui.revise_link", "Revise link")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              props.onRemoveRelationship({ claimNode: view.claim, evidenceNode: row.evidence, edge: row.edge });
            }, style: { minHeight: "44px", padding: "7px 11px", borderRadius: "8px", border: "1px solid #fca5a5", background: "#fff", color: "#b91c1c", fontSize: "12px", fontWeight: 800 } }, _alloE2T("research_hub.ui.remove_link", "Remove link"))));
          })) : /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: { marginTop: "9px", padding: "10px", borderRadius: "7px", background: "#fef2f2", color: "#991b1b", fontSize: "13px", lineHeight: 1.5, fontWeight: 800 } }, _alloE2T("research_hub.ui.no_explicit_supporting_evidence_is_connected", "No explicit supporting evidence is connected yet.")), /* @__PURE__ */ React.createElement("details", { className: "rh-callout", "data-evidence-repair-form": "true", "data-help-key": "research_hub_evidence_connect", open: draft.edgeId ? true : void 0, style: { marginTop: "10px", border: "1px solid #bfdbfe", borderRadius: "9px", background: "#eff6ff" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", padding: "10px", minHeight: "44px", boxSizing: "border-box", fontSize: "13px", fontWeight: 900, color: "#1d4ed8" } }, draft.edgeId ? _alloE2T("research_hub.ui.revise_this_relationship", "Revise this relationship") : _alloE2T("research_hub.ui.connect_evidence", "Connect evidence")), /* @__PURE__ */ React.createElement("div", { style: { padding: "0 10px 10px", display: "grid", gap: "9px" } }, /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, _alloE2T("research_hub.ui.evidence", "Evidence"), /* @__PURE__ */ React.createElement("select", { "aria-label": _alloE2T("research_hub.ui.evidence_for", "Evidence for") + " " + view.claim.label, value: draft.evidenceId, onChange: function(event) {
            updateDraft(view.claim.id, { evidenceId: event.target.value });
          }, style: { display: "block", width: "100%", minHeight: "44px", marginTop: "4px", borderRadius: "8px", border: "1px solid #94a3b8", padding: "7px", fontSize: "13px" } }, /* @__PURE__ */ React.createElement("option", { value: "" }, _alloE2T("research_hub.ui.choose_evidence", "Choose evidence\u2026")), evidenceNodes.map(function(node) {
            return /* @__PURE__ */ React.createElement("option", { key: node.id, value: node.id }, String(node.type || "").replace("_", " ") + ": " + node.label);
          }))), /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, _alloE2T("research_hub.ui.relationship", "Relationship"), /* @__PURE__ */ React.createElement("select", { "data-help-key": "research_hub_evidence_relationship", "aria-label": _alloE2T("research_hub.ui.relationship_for", "Relationship for") + " " + view.claim.label, value: draft.relationship, onChange: function(event) {
            updateDraft(view.claim.id, { relationship: event.target.value });
          }, style: { display: "block", width: "100%", minHeight: "44px", marginTop: "4px", borderRadius: "8px", border: "1px solid #94a3b8", padding: "7px", fontSize: "13px" } }, /* @__PURE__ */ React.createElement("option", { value: "supports" }, _alloE2T("research_hub.ui.supports", "Supports")), /* @__PURE__ */ React.createElement("option", { value: "complicates" }, _alloE2T("research_hub.ui.complicates", "Complicates")), /* @__PURE__ */ React.createElement("option", { value: "contradicts" }, _alloE2T("research_hub.ui.contradicts", "Contradicts")), /* @__PURE__ */ React.createElement("option", { value: "contextualizes" }, _alloE2T("research_hub.ui.contextualizes", "Contextualizes")))), /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, warrantPrompt, /* @__PURE__ */ React.createElement("textarea", { "data-help-key": "research_hub_evidence_warrant", "aria-label": _alloE2T("research_hub.ui.warrant_for", "Warrant for") + " " + view.claim.label, value: draft.warrant, onChange: function(event) {
            updateDraft(view.claim.id, { warrant: event.target.value.slice(0, 900) });
          }, rows: 3, maxLength: 900, style: { display: "block", width: "100%", boxSizing: "border-box", marginTop: "4px", borderRadius: "8px", border: "1px solid #94a3b8", padding: "8px", fontSize: "13px", lineHeight: 1.5 } })), /* @__PURE__ */ React.createElement("button", { type: "button", disabled: !draft.evidenceId || String(draft.warrant || "").trim().length < 4, onClick: function() {
            submitRelationship(view.claim, draft);
          }, style: { minHeight: "44px", border: 0, borderRadius: "8px", background: draft.evidenceId && String(draft.warrant || "").trim().length >= 4 ? "#1d4ed8" : "#e2e8f0", color: draft.evidenceId && String(draft.warrant || "").trim().length >= 4 ? "#fff" : "#334155", fontSize: "13px", fontWeight: 900 } }, draft.edgeId ? _alloE2T("research_hub.ui.save_revised_relationship", "Save revised relationship") : _alloE2T("research_hub.ui.add_relationship", "Add relationship")))));
        })) : /* @__PURE__ */ React.createElement("div", { className: "rh-subcard", role: "status", style: { padding: "10px", borderRadius: "8px", background: "#f8fafc", color: "#475569", fontSize: "13px", lineHeight: 1.5 } }, _alloE2T("research_hub.ui.create_a_claim_design_claim_or", "Create a claim, design claim, or humanities position to begin the evidence workbench. No rigor status is assigned until a claim exists.")), actionCount || reviewCount ? /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "status", style: { marginTop: "11px", padding: "10px", borderRadius: "8px", background: actionCount ? "#fef2f2" : "#fffbeb", color: actionCount ? "#991b1b" : "#92400e", fontSize: "13px", lineHeight: 1.5 } }, /* @__PURE__ */ React.createElement("strong", null, actionCount, " ", _alloE2T("research_hub.ui.action", "action \xB7"), " ", reviewCount, " ", _alloE2T("research_hub.ui.review", "review")), unlinkedCount ? " \xB7 " + unlinkedCount + (" " + _alloE2T("research_hub.ui.recorded_evidence_item_s_are_not", "recorded evidence item(s) are not connected to an argument.")) : "", integrityIssues.length > 0 && /* @__PURE__ */ React.createElement("ul", { style: { margin: "6px 0 0", paddingInlineStart: "20px" } }, integrityIssues.map(function(item, index) {
          return /* @__PURE__ */ React.createElement("li", { key: item.code + index }, item.message);
        }))) : hasClaims ? /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "status", style: { marginTop: "11px", color: "#166534", fontSize: "13px", lineHeight: 1.5, fontWeight: 800 } }, _alloE2T("research_hub.ui.every_current_claim_has_explicit_support", "Every current claim has explicit support, warrants are present, and counterevidence is represented.")) : null, /* @__PURE__ */ React.createElement("div", { role: "group", "data-help-key": "research_hub_evidence_exports", "aria-label": _alloE2T("research_hub.ui.portable_inquiry_exports", "Portable inquiry exports"), style: { marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "8px" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onDownloadGraph, style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: "1px solid #475569", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.evidence_graph_json", "Evidence graph JSON")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onDownloadAnnotations, disabled: !graph.counts.annotation, style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: "1px solid #7c3aed", background: "#fff", color: "#6d28d9", fontSize: "12px", fontWeight: 900, opacity: graph.counts.annotation ? 1 : 0.5 } }, _alloE2T("research_hub.ui.w3c_annotations", "W3C annotations")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onDownloadCitations, disabled: !citationCount, style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: "1px solid #0369a1", background: "#fff", color: "#0369a1", fontSize: "12px", fontWeight: 900, opacity: citationCount ? 1 : 0.5 } }, _alloE2T("research_hub.ui.csl_citations", "CSL citations")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onDownloadRoCrate, style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: "1px solid #0f766e", background: "#fff", color: "#0f766e", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.ro_crate_1_3_metadata", "RO-Crate 1.3 metadata")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: props.onDownloadBundle, style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: 0, background: "#312e81", color: "#fff", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.complete_interoperability_bundle", "Complete interoperability bundle")), /* @__PURE__ */ React.createElement("button", { type: "button", "data-rh-download-html": "true", "data-help-key": "research_hub_evidence_export_html", onClick: props.onDownloadHtml, className: "rh-btn-sec", style: { minHeight: "44px", padding: "8px 11px", borderRadius: "8px", border: "1px solid #312e81", background: "#fff", color: "#312e81", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.printable_portfolio_html", "Printable portfolio (HTML)")))));
      }
      function researchId(prefix) {
        return String(prefix || "rh") + Date.now() + "_" + Math.floor(Math.random() * 1e6);
      }
      function readCaptureInbox() {
        try {
          var parsed = JSON.parse(safeLocal(CAPTURE_INBOX_KEY) || "[]", safeJsonReviver);
          return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
          return [];
        }
      }
      function writeCaptureInbox(items) {
        return safeLocal(CAPTURE_INBOX_KEY, JSON.stringify(items || [])) === true;
      }
      function removeCaptureInboxItem(id) {
        return writeCaptureInbox(readCaptureInbox().filter(function(item) {
          return item && item.id !== id;
        }));
      }
      function normalizeResearchCapture(input) {
        if (!input || typeof input !== "object") return { ok: false, reason: "Capture must be an object." };
        var preliminaryToolId = String(input.sourceToolId || "").trim().slice(0, 80);
        var preliminaryContract = input.integrationContract || (isSafeRegistryKey(preliminaryToolId) ? registeredToolIntegrations[preliminaryToolId] : null) || null;
        var privacyResult = enforceCapturePrivacy(input, preliminaryContract);
        if (!privacyResult.ok) return privacyResult;
        input = privacyResult.value;
        var sourceToolId = String(input.sourceToolId || "").trim().slice(0, 80);
        var title = String(input.title || "").trim().slice(0, 180);
        var summary = String(input.summary || "").trim().slice(0, 4e3);
        if (!isSafeRegistryKey(sourceToolId) || !title || !summary) return { ok: false, reason: "sourceToolId, title, and summary are required." };
        var safeData = input.data && typeof input.data === "object" ? input.data : {};
        var serialized = "";
        try {
          serialized = JSON.stringify(safeData);
        } catch (_) {
          return { ok: false, reason: "Artifact data must be serializable." };
        }
        if (serialized.length > MAX_CAPTURE_BYTES) return { ok: false, reason: "Artifact is too large. Capture a summary instead of raw files or sequences." };
        safeData = JSON.parse(serialized, safeJsonReviver);
        var contract = input.integrationContract || registeredToolIntegrations[sourceToolId] || null;
        var checkedContract = contract ? validateToolIntegrationContract(contract) : { ok: true, issues: [], contract: null };
        if (!checkedContract.ok) return { ok: false, reason: "Integration contract is invalid: " + checkedContract.issues.join("; ") };
        if (checkedContract.contract && checkedContract.contract.id !== sourceToolId) return { ok: false, reason: "Integration contract id must match sourceToolId." };
        if (checkedContract.contract) registeredToolIntegrations[sourceToolId] = checkedContract.contract;
        var captureMeta = {
          sourceToolId,
          sourceToolName: String(input.sourceToolName || sourceToolId).trim().slice(0, 120),
          sourceToolVersion: String(input.sourceToolVersion || "unknown").trim().slice(0, 40),
          sourceRecordId: String(input.sourceRecordId || "").trim().slice(0, 180),
          generatedAt: String(input.generatedAt || (/* @__PURE__ */ new Date()).toISOString()).slice(0, 80)
        };
        var artifact = {
          id: researchId("capture_"),
          sourceToolId: captureMeta.sourceToolId,
          sourceToolName: captureMeta.sourceToolName,
          sourceToolVersion: captureMeta.sourceToolVersion,
          artifactKind: String(input.artifactKind || "tool_observation").trim().slice(0, 80),
          title,
          summary,
          data: safeData,
          provenance: {
            sourceRecordId: captureMeta.sourceRecordId,
            sourceUrl: safeResearchHttpUrl(input.sourceUrl),
            generatedAt: captureMeta.generatedAt,
            privacy: String(input.privacy || "No raw files or direct identifiers included.").slice(0, 500)
          },
          integrationContract: checkedContract.contract,
          integrationContractStatus: checkedContract.contract ? "validated" : "unregistered",
          reproducibilityReceipt: normalizeReproducibilityReceipt(input.reproducibilityReceipt || input.reproducibility, captureMeta, checkedContract.contract),
          privacyFindings: privacyResult.findings || [],
          queuedAt: Date.now()
        };
        artifact.captureFingerprint = captureFingerprint(artifact);
        artifact.integrationHealth = assessResearchArtifactIntegration(artifact);
        return { ok: true, artifact };
      }
      function queueResearchCapture(input) {
        var normalized = normalizeResearchCapture(input);
        if (!normalized.ok) return normalized;
        var inbox = readCaptureInbox();
        if (inbox.length >= MAX_CAPTURE_INBOX_ITEMS) return { ok: false, reason: "The Research Hub capture inbox is full. Review or dismiss queued artifacts before sending more." };
        var fingerprint = normalized.artifact.captureFingerprint;
        if (inbox.some(function(item) {
          return item && item.captureFingerprint === fingerprint;
        })) return { ok: false, duplicate: true, reason: "This artifact is already waiting for review." };
        var cutoff = Date.now() - CAPTURE_RATE_WINDOW_MS;
        var recentFromTool = inbox.filter(function(item) {
          return item && item.sourceToolId === normalized.artifact.sourceToolId && item.queuedAt >= cutoff;
        }).length;
        if (recentFromTool >= MAX_CAPTURES_PER_TOOL_PER_MINUTE) return { ok: false, rateLimited: true, reason: "This tool sent too many captures in one minute. Review the queue before trying again." };
        inbox.push(normalized.artifact);
        if (!writeCaptureInbox(inbox)) return { ok: false, reason: "Local storage is unavailable or full. Download existing portfolio work before retrying." };
        try {
          window.dispatchEvent(new CustomEvent("alloflow:research-capture", { detail: normalized.artifact }));
        } catch (_) {
        }
        return { ok: true, queued: true, captureId: normalized.artifact.id, privacyFindings: normalized.artifact.privacyFindings };
      }
      var MAX_AI_CALLS_PER_SESSION = 8;
      var VOICE_NOTE_MAX_SECONDS = 60;
      var INPUT_HARD_CAP = 1500;
      var PROVENANCE_ARRAY_FIELDS = [
        "wonderings",
        "modelSnapshots",
        "sources",
        "evidenceCards",
        "claims",
        "claimEvidenceLinks",
        "tradeOffLedger",
        "constraintMatrix",
        "criteria",
        "candidateConcepts",
        "decisionMatrix",
        "testProtocol",
        "buildLog",
        "testRun",
        "stakeholderFeedback",
        "failureLog",
        "designClaims",
        "framings",
        "framingProbes",
        "positionalitySnapshots",
        "absentVoices",
        "questionStakeholders",
        "humanitiesPlausibleAnswers",
        "compositions",
        "capturedArtifacts"
      ];
      function stampNewInquiryArtifacts(prev, next) {
        if (!next || typeof next !== "object") return prev;
        var methodPackId = next.activeMethodPack || prev.activeMethodPack || null;
        var episodeId = next.activeInquiryEpisodeId || prev.activeInquiryEpisodeId || null;
        if (!methodPackId && !episodeId) return next;
        PROVENANCE_ARRAY_FIELDS.forEach(function(field) {
          var before = Array.isArray(prev[field]) ? prev[field] : [];
          var after = Array.isArray(next[field]) ? next[field] : [];
          if (!after.length || after === before) return;
          var oldIds = new Set(before.map(function(item) {
            return item && item.id;
          }).filter(Boolean));
          next[field] = after.map(function(item, index) {
            if (!item || typeof item !== "object") return item;
            var isNew = item.id ? !oldIds.has(item.id) : index >= before.length;
            if (!isNew || item.methodPackId && item.inquiryEpisodeId) return item;
            return Object.assign({}, item, {
              methodPackId: item.methodPackId || methodPackId,
              inquiryEpisodeId: item.inquiryEpisodeId || episodeId
            });
          });
        });
        return next;
      }
      var ANSWER_HARD_CAP = 800;
      var COOLDOWN_MS = 1500;
      var DEV_LEVELS = [
        { key: "k2", label: "K\u20132", long: "Early elementary (K\u20132)" },
        { key: "3_5", label: "3\u20135", long: "Upper elementary (3\u20135)" },
        { key: "6_8", label: "6\u20138", long: "Middle school (6\u20138)" },
        { key: "9_12", label: "9\u201312", long: "High school (9\u201312)" },
        { key: "ap", label: _alloE2T("research_hub.ui.ap_honors", "AP / honors"), long: "AP / honors / dual-enrollment" }
      ];
      function gradeLevelToDevLevel(gl) {
        if (!gl || typeof gl !== "string") return null;
        var s = gl.toLowerCase();
        if (s.indexOf("kindergarten") !== -1 || s.indexOf("pre-k") !== -1 || s.indexOf("pre-kindergarten") !== -1) return "k2";
        if (s.indexOf("college") !== -1 || s.indexOf("graduate") !== -1) return "ap";
        var m = s.match(/(\d+)\s*(?:st|nd|rd|th)?\s*grade/);
        if (m) {
          var n = parseInt(m[1], 10);
          if (n <= 2) return "k2";
          if (n <= 5) return "3_5";
          if (n <= 8) return "6_8";
          return "9_12";
        }
        return null;
      }
      function safeLocal(key, value) {
        try {
          var useSession = typeof window !== "undefined" && (Boolean(window.__alloQrStudentMode) || window.__alloStudentView === true || window.__alloSharedDevice === true || window.__alloStudentAiDisabled === true);
          var storage = useSession ? window.sessionStorage : window.localStorage;
          if (!storage) return value === void 0 ? null : false;
          if (value === void 0) return storage.getItem(key);
          if (value === null) {
            storage.removeItem(key);
            return true;
          }
          storage.setItem(key, value);
          return true;
        } catch (_) {
          return value === void 0 ? null : false;
        }
      }
      function downloadTextFile(filename, text, mimeType) {
        var url = null;
        try {
          var raw = String(filename || "research-hub-export.txt").trim();
          var dot = raw.lastIndexOf(".");
          var ext = dot > 0 && dot >= raw.length - 8 ? raw.slice(dot).replace(/[^a-zA-Z0-9.]/g, "") : "";
          var stem = (ext ? raw.slice(0, dot) : raw).replace(/[\\/:*?"<>|\x00-\x1f]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 84) || "research-hub-export";
          var blob = new Blob([String(text == null ? "" : text)], { type: mimeType || "text/plain;charset=utf-8" });
          url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = stem + ext;
          document.body.appendChild(a);
          a.click();
          window.setTimeout(function() {
            try {
              if (a.parentNode) a.parentNode.removeChild(a);
            } catch (_) {
            }
            try {
              URL.revokeObjectURL(url);
            } catch (_) {
            }
          }, 1500);
          return true;
        } catch (_) {
          if (url) {
            try {
              URL.revokeObjectURL(url);
            } catch (__) {
            }
          }
          return false;
        }
      }
      function downloadJsonFile(filename, value) {
        try {
          return downloadTextFile(filename, JSON.stringify(value, null, 2), "application/json;charset=utf-8");
        } catch (_) {
          return false;
        }
      }
      function researchMediaHash(value) {
        var input = String(value == null ? "" : value);
        var out = 2166136261;
        for (var i = 0; i < input.length; i++) {
          out ^= input.charCodeAt(i);
          out = Math.imul(out, 16777619);
        }
        return (out >>> 0).toString(16).padStart(8, "0");
      }
      function _collectMediaRefs(value, out) {
        if (!value || typeof value !== "object") return out;
        if (Array.isArray(value)) {
          value.forEach(function(item) {
            _collectMediaRefs(item, out);
          });
          return out;
        }
        Object.keys(value).forEach(function(key) {
          var child = value[key];
          if (/Ref$/.test(key) && typeof child === "string" && child.indexOf("media:") === 0) out.push(child);
          else _collectMediaRefs(child, out);
        });
        return out;
      }
      function _recoveryMediaRefs() {
        var refs = [];
        try {
          var raw = safeLocal(RECOVERY_STORAGE_KEY);
          if (!raw) return refs;
          var parsed = JSON.parse(raw, safeJsonReviver);
          if (parsed && typeof parsed.raw === "string") {
            var inner = JSON.parse(parsed.raw, safeJsonReviver);
            _collectMediaRefs(inner, refs);
          } else if (parsed && typeof parsed === "object") {
            _collectMediaRefs(parsed, refs);
          }
        } catch (_) {
        }
        return refs;
      }
      function extractLargeResearchMedia(journal) {
        var clone = safeJsonClone(journal) || {};
        var entries = [];
        var refs = [];
        function walk(value, path) {
          if (!value || typeof value !== "object") return;
          if (Array.isArray(value)) {
            value.forEach(function(item, index) {
              walk(item, path.concat(index));
            });
            return;
          }
          Object.keys(value).forEach(function(key) {
            var child = value[key];
            if (/Ref$/.test(key) && typeof child === "string" && child.indexOf("media:") === 0) refs.push(child);
            if (/^(audioBase64|sketchDataUrl|imageDataUrl)$/i.test(key) && typeof child === "string" && utf8ByteLength(child) >= MEDIA_INLINE_THRESHOLD_BYTES) {
              var tail = child.length > 256 ? child.slice(-256) : "";
              var ref = "media:" + researchMediaHash(path.concat(key).join(".") + "|" + child.length + "|" + child.slice(0, 256) + "|" + tail);
              entries.push({ id: ref, value: child, updatedAt: Date.now() });
              refs.push(ref);
              value[key] = null;
              value[key + "Ref"] = ref;
              return;
            }
            walk(child, path.concat(key));
          });
        }
        walk(clone, []);
        return { journal: clone, entries, refs: Array.from(new Set(refs)) };
      }
      function openResearchMediaDb() {
        return new Promise(function(resolve, reject) {
          if (!window.indexedDB) {
            reject(new Error("IndexedDB unavailable"));
            return;
          }
          var request = window.indexedDB.open(MEDIA_DB_NAME, 1);
          request.onupgradeneeded = function() {
            var db = request.result;
            if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) db.createObjectStore(MEDIA_STORE_NAME, { keyPath: "id" });
          };
          request.onsuccess = function() {
            resolve(request.result);
          };
          request.onerror = function() {
            reject(request.error || new Error("IndexedDB open failed"));
          };
        });
      }
      function persistResearchMedia(extracted) {
        if (!extracted || !extracted.entries.length && !extracted.refs.length) return Promise.resolve(false);
        var recoveryRefs = _recoveryMediaRefs();
        return openResearchMediaDb().then(function(db) {
          return new Promise(function(resolve, reject) {
            var transaction = db.transaction(MEDIA_STORE_NAME, "readwrite");
            var store = transaction.objectStore(MEDIA_STORE_NAME);
            extracted.entries.forEach(function(entry) {
              store.put(entry);
            });
            var active = /* @__PURE__ */ Object.create(null);
            extracted.refs.forEach(function(ref) {
              active[ref] = true;
            });
            recoveryRefs.forEach(function(ref) {
              active[ref] = true;
            });
            var cursorRequest = store.openCursor();
            cursorRequest.onsuccess = function() {
              var cursor = cursorRequest.result;
              if (!cursor) return;
              if (!active[cursor.key]) cursor.delete();
              cursor.continue();
            };
            transaction.oncomplete = function() {
              db.close();
              resolve(true);
            };
            transaction.onerror = function() {
              db.close();
              reject(transaction.error || new Error("IndexedDB write failed"));
            };
            transaction.onabort = transaction.onerror;
          });
        }).catch(function() {
          return false;
        });
      }
      function hydrateResearchMedia(journal) {
        var clone = safeJsonClone(journal) || journal;
        var targets = [];
        function collect(value) {
          if (!value || typeof value !== "object") return;
          if (Array.isArray(value)) {
            value.forEach(collect);
            return;
          }
          Object.keys(value).forEach(function(key) {
            var child = value[key];
            if (/^(audioBase64|sketchDataUrl|imageDataUrl)Ref$/i.test(key) && typeof child === "string" && child.indexOf("media:") === 0) {
              var targetKey = key.slice(0, -3);
              if (isSafeRegistryKey(targetKey)) targets.push({ owner: value, key: targetKey, ref: child });
            } else collect(child);
          });
        }
        collect(clone);
        if (!targets.length) return Promise.resolve({ journal: clone, hydrated: false, missing: [], mediaByRef: /* @__PURE__ */ Object.create(null) });
        return openResearchMediaDb().then(function(db) {
          return new Promise(function(resolve) {
            var settled = false;
            var finish = function(res) {
              if (settled) return;
              settled = true;
              try {
                db.close();
              } catch (_) {
              }
              resolve(res);
            };
            var transaction = db.transaction(MEDIA_STORE_NAME, "readonly");
            var store = transaction.objectStore(MEDIA_STORE_NAME);
            var pending = targets.length;
            var hydrated = false;
            var missing = [];
            var mediaByRef = /* @__PURE__ */ Object.create(null);
            transaction.onerror = function() {
              finish({ journal: clone, hydrated, missing: targets.map(function(t) {
                return t.ref;
              }), mediaByRef });
            };
            transaction.onabort = transaction.onerror;
            targets.forEach(function(target) {
              var request = store.get(target.ref);
              request.onsuccess = function() {
                if (request.result && typeof request.result.value === "string") {
                  target.owner[target.key] = request.result.value;
                  mediaByRef[target.ref] = request.result.value;
                  hydrated = true;
                } else missing.push(target.ref);
                pending -= 1;
                if (!pending) finish({ journal: clone, hydrated, missing, mediaByRef });
              };
              request.onerror = function() {
                missing.push(target.ref);
                pending -= 1;
                if (!pending) finish({ journal: clone, hydrated, missing, mediaByRef });
              };
            });
          });
        }).catch(function() {
          return { journal: clone, hydrated: false, missing: targets.map(function(target) {
            return target.ref;
          }), mediaByRef: /* @__PURE__ */ Object.create(null) };
        });
      }
      function applyHydratedResearchMedia(journal, mediaByRef) {
        if (!journal || !mediaByRef) return journal;
        var clone = safeJsonClone(journal) || journal;
        var changed = false;
        function walk(value) {
          if (!value || typeof value !== "object") return;
          if (Array.isArray(value)) {
            value.forEach(walk);
            return;
          }
          Object.keys(value).forEach(function(key) {
            var child = value[key];
            if (/^(audioBase64|sketchDataUrl|imageDataUrl)Ref$/i.test(key) && typeof child === "string" && Object.prototype.hasOwnProperty.call(mediaByRef, child)) {
              var targetKey = key.slice(0, -3);
              if (isSafeRegistryKey(targetKey) && !value[targetKey]) {
                value[targetKey] = mediaByRef[child];
                changed = true;
              }
            } else {
              walk(child);
            }
          });
        }
        walk(clone);
        return changed ? clone : journal;
      }
      function clearResearchMediaStore() {
        return openResearchMediaDb().then(function(db) {
          return new Promise(function(resolve) {
            var transaction = db.transaction(MEDIA_STORE_NAME, "readwrite");
            transaction.objectStore(MEDIA_STORE_NAME).clear();
            transaction.oncomplete = function() {
              db.close();
              resolve(true);
            };
            transaction.onerror = function() {
              db.close();
              resolve(false);
            };
          });
        }).catch(function() {
          return false;
        });
      }
      function emptyJournal() {
        return {
          v: 6,
          // Inquiry-episode + cross-tool provenance revision
          createdAt: Date.now(),
          updatedAt: Date.now(),
          devLevel: "6_8",
          activeLane: null,
          // 'scientific' | 'engineering' | 'humanities' | null
          activeMethodPack: null,
          // specific inquiry approach; several packs can share a lane
          methodPackHistory: [],
          // append-only: [{ id, laneId, episodeId, selectedAt }]
          inquiryEpisodes: [],
          // append-only method episodes
          activeInquiryEpisodeId: null,
          capturedArtifacts: [],
          // approved cross-tool artifacts with provenance
          activeStage: null,
          // lane-specific stage key
          // Cross-lane substrate fields:
          questionTitle: "",
          // the inquiry framing in the student's words
          // Tier-2: dedicated wonderings substrate (Scientific lane Stage 1). Kept
          // separate from evidenceCards so the Wonder-sorter gate count is
          // structural, not parsed — per the gate-enforcement reviewer.
          wonderings: [],
          // [{ id, ts, text, durationS?, kindFromSorter? }]
          modelSnapshots: [],
          // [{ v, ts, text, confidence, knownUnknowns, loopBackOrigin?, deltaFromPrior? }]
          sources: [],
          // [{ id, ts, kind, citation, notes, sift }]
          evidenceCards: [],
          // [{ id, ts, kind: 'text'|'voice', text, audioBase64, durationS, tag, surprise? }]
          // Tier-2: first-class claims substrate (Scientific lane Stage 6) — the
          // export artifact's headline data lives at the top level, not nested.
          claims: [],
          // [{ id, ts, text, label, staleLabel?, aiLabelQuestion?, warrantText?, calibrationResponse? }]
          claimEvidenceLinks: [],
          // [{ id, claim, evidenceIds, warrant, qualifier, rebuttal }]
          positionality: { text: "", audioBase64: null, durationS: 0 },
          // Tier-3: tradeOffLedger and constraintMatrix slots reserved at Tier 1
          // are EXTENDED to carry units + sacrificed-criterion + whose-interest.
          // Shapes lazy-migrated by loadJournal so older sessions don't crash.
          tradeOffLedger: [],
          // [{ v, ts, criterion: gainedConstraintId, sacrificedCriterion: sacrificedConstraintId, accepted: declarationText, justification, whoseInterestThisServes, acceptedPriorityRank, justificationAudioBase64?, loopBackOrigin? }]
          constraintMatrix: [],
          // [{ id, ts, criterion, target, unit, measured, weight, source, tier, staleLabel? }]
          // Tier-3 Engineering Design lane top-level fields. Each is justified as
          // top-level because cross-stage rendering, structural distinctness
          // gates, AI validators, and export-time substring-link checks all need
          // direct access. Nesting any of these in stageNotes would break those
          // gates or render-paths. See docs/research_lane_engineering_design.md.
          stakeholderProfile: null,
          // { name, group?, accessNote: 'direct'|'proxy'|'imagined_with_research', epistemicStatus: 'invented'|'observed'|'interviewed'|'curriculum_prompt', whyThisStakeholderJustification, voiceNote?, ts, staleLabel? }
          criteria: [],
          // [{ id, name, unit, target, direction: 'maximize'|'minimize'|'meet', weight: 1-5, kind: 'stakeholder-derived'|'physical-safety'|'measurable-other', ts, staleLabel? }]
          candidateConcepts: [],
          // [{ id, ts, name, sketchText, sketchDataUrl?, audioBase64?, durationS?, materialsList, constraintsSatisfied, constraintsPunted, riskiestAssumption, killReason?, chosen?, supersededBy? }]
          decisionMatrix: [],
          // [{ candidateId, criterionId, score: 1-5, reasonText, ts }]
          criteriaWeightLog: [],
          // append-only: [{ ts, criterionId, fromWeight, toWeight, afterMatrixFilled }]
          testProtocol: [],
          // [{ id, criterionId, procedureText, instrument, unit, pass_threshold, conditions?, ts }]
          buildLog: [],
          // append-only: [{ v, ts, candidateId, buildText, materialsActually, photoDescription, durationS_voice?, audioBase64?, loopBackOrigin?, deltaFromPrior? }]
          testRun: [],
          // [{ id, v, ts, buildLogV, criterionId, measured, unit, passed, observationText, audioBase64?, durationS? }]
          stakeholderFeedback: [],
          // [{ id, ts, prototypeVersionRef, verbatimResponse?, proxyJustification?, audioBase64?, durationS?, observerNotes, surprises, criteriaJudgments: [{ criterionId, stakeholderJudgment }] }]
          failureLog: [],
          // [{ id, ts, fromTestRunId, modeText, causeHypothesisText, changedVariable: { name, fromValue, toValue }, predictedEffectText, retestRunId, predictionVsRealityRadio? }]
          designClaims: [],
          // [{ id, ts, text, kind: 'serves_stakeholder'|'satisfies_criterion'|'acknowledges_limit', label, staleLabel?, claimEvidenceRunIds, constraintRefs, tradeoffRefs, aiLabelQuestion?, calibrationResponse? }]
          // Tier-4 Humanities & Social Research lane top-level fields. Each is
          // justified as top-level because cross-stage gates, AI validators, the
          // ForeclosureCoda substring-link composition, and the WarrantTrajectoryRibbon
          // assessment artifact all need direct array access. See
          // docs/research_lane_humanities_design.md.
          framings: [],
          // [{ id, ts, label, framingPrompt, frameKindChip, whatItForegrounds, whatItOccludes, whichVettedSourcesFitIt, domain, staleLabel?, supersededBy? }]
          humanitiesPosition: null,
          // { text, ts, staleLabel, label, whatThisClaimDoesNotSpeakTo, positionalityLinkText } — SINGLETON (Humanities artifacts organize around one defensible stance)
          framingProbes: [],
          // append-only: [{ id, ts, framingId, linkId, verdict: 'warrant_survives'|'warrant_contracts'|'warrant_fails', studentRationale, quotedSnippetRef, loopBackOrigin?, allSurvivesJustification? }]
          positionalitySnapshots: [],
          // append-only versioned: [{ v, ts, materialRelationshipText, visibilityField, obscuringField, whoseStandpointIsStructurallyAbsentText, partialIncorporationCommitmentsText, epistemicStatus, audioBase64?, durationS?, deltaFromPriorText?, loopBackOrigin?, devLevelMode }]
          absentVoices: [],
          // [{ id, ts, whoseVoiceText, whyAbsentChip, whatTheyMightSeeText, partialIncorporationAttemptText?, sourceIdContext?, staleLabel? }]
          questionStakeholders: [],
          // [{ id, ts, whoseQuestionIsThis, whyTheyCareText, whatThisFramingForegrounds, whatThisFramingObscures, staleLabel? }] — distinct from singleton Engineering stakeholderProfile (humanities needs plural)
          humanitiesPlausibleAnswers: [],
          // [{ id, ts, text, isWorkingPosition, staleLabel? }]
          stakesAudience: null,
          // { chip: 'school_community'|'city'|'named_public'|'historical_record'|'policymakers', label, ts, staleLabel? } — closed enum (no free-text escape)
          genreChoice: null,
          // { genre: 'op_ed'|'policy_memo'|'civic_action_statement'|'exhibit_text', ts, lockUntilSubstrateLinkPass, staleLabel? }
          compositions: [],
          // append-only versioned: [{ id, v, ts, genreChoice, bodyText, bodyClaimTags, loadBearingClaimId, publicAccountabilityTarget, publicAccountabilityNote, foreclosureCodaText, foreclosureCodaHash, audioBase64?, durationS?, loopBackOrigin?, deltaFromPriorText?, no_ai_notes }]
          authorshipLog: [],
          // [{ ts, field, eventKind: 'paste'|'large_insert', acknowledged, whereFromNote? }] — anti-laundering structural friction
          stageNotes: {},
          // { stageKey: { text, audioBase64, durationS, ts, exemplarViewed?, exemplarDismissed?, supersededBy?, acknowledgedSuperseded?, ...stageSpecific } }
          // Tier-2: loopBacks now carry a whyChipId (1-tap canned reason) so
          // the field is reliably populated — per the loop-back-architecture
          // reviewer who flagged the empty-why failure mode.
          loopBacks: [],
          // [{ ts, fromStage, toStage, whyChipId, why?, returnedToOrigin? }]
          // Tier-2: aiHistory records BOTH successful calls AND blocked/rejected
          // ones with bypass_signals + rejectReason for teacher dashboards.
          aiHistory: [],
          // [{ ts, touchpoint, in?, summary?, blocked, gate_reason?, bypass_signals?, rejectReason?, attemptedShapeKeys?, traceId? }]
          aiCallCount: 0,
          // resets on session reload only
          // Tier-2: pendingLoopReturn lets the lane offer "return to where I was"
          // after the student edits an upstream stage during a loop-back.
          pendingLoopReturn: null,
          // null | { fromStage, ts }
          sessionStartedAt: Date.now()
        };
      }
      function _safeResearchImageDataUrl(raw) {
        if (typeof raw !== "string") return null;
        var trimmed = raw.trim();
        if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) return trimmed;
        return null;
      }
      function _sanitizeImportedTree(value, depth) {
        if (depth > 10 || !value || typeof value !== "object") return value;
        if (Array.isArray(value)) {
          return value.filter(function(item) {
            return item !== null && item !== void 0;
          }).map(function(item) {
            return _sanitizeImportedTree(item, depth + 1);
          });
        }
        var out = {};
        Object.keys(value).forEach(function(key) {
          var v = value[key];
          if (key === "audioBase64" && typeof v === "string") {
            out[key] = safeResearchAudioDataUrl(v);
            return;
          }
          if ((key === "sketchDataUrl" || key === "imageDataUrl") && typeof v === "string") {
            out[key] = _safeResearchImageDataUrl(v);
            return;
          }
          if ((key === "sourceUrl" || key === "url" || key === "stableUrl") && typeof v === "string") {
            out[key] = safeResearchHttpUrl(v) || "";
            return;
          }
          out[key] = _sanitizeImportedTree(v, depth + 1);
        });
        return out;
      }
      function _sanitizeJournalScalars(j) {
        if (!j || typeof j !== "object") return j;
        if (typeof j.questionTitle !== "string") j.questionTitle = j.questionTitle == null ? "" : String(j.questionTitle);
        j.questionTitle = j.questionTitle.slice(0, 240);
        if (typeof j.devLevel !== "string" || !DEV_LEVELS.some(function(d) {
          return d.key === j.devLevel;
        })) j.devLevel = "6_8";
        if (!isPlainRecord(j.stageNotes)) j.stageNotes = {};
        if (!isPlainRecord(j.positionality)) j.positionality = { text: "", audioBase64: null, durationS: 0 };
        else {
          if (typeof j.positionality.text !== "string") j.positionality.text = "";
          if (j.positionality.audioBase64 && typeof j.positionality.audioBase64 === "string") {
            j.positionality.audioBase64 = safeResearchAudioDataUrl(j.positionality.audioBase64);
          }
          j.positionality.durationS = Number.isFinite(Number(j.positionality.durationS)) ? Math.max(0, Number(j.positionality.durationS)) : 0;
        }
        if (j.humanitiesPosition !== null && !isPlainRecord(j.humanitiesPosition)) j.humanitiesPosition = null;
        if (j.stakeholderProfile !== null && !isPlainRecord(j.stakeholderProfile)) j.stakeholderProfile = null;
        if (j.stakesAudience !== null && !isPlainRecord(j.stakesAudience)) j.stakesAudience = null;
        if (j.genreChoice !== null && !isPlainRecord(j.genreChoice)) j.genreChoice = null;
        return j;
      }
      function normalizeImportedPortfolioRecord(record) {
        if (!isPlainRecord(record)) return { ok: false, errors: ["Portfolio data must be an object."], journal: null };
        var version = Number(record.v);
        if (!Number.isInteger(version) || version < 1 || version > 6) return { ok: false, errors: ["Supported portfolio schema versions are 1 through 6."], journal: null };
        var fresh = emptyJournal();
        var arrayFields = Object.keys(fresh).filter(function(field) {
          return Array.isArray(fresh[field]);
        });
        Object.keys(fresh).forEach(function(key) {
          if (record[key] !== void 0) fresh[key] = _sanitizeImportedTree(safeJsonClone(record[key]), 0);
        });
        arrayFields.forEach(function(field) {
          if (!Array.isArray(fresh[field])) fresh[field] = [];
          else fresh[field] = fresh[field].filter(function(item) {
            return item !== null && item !== void 0;
          });
        });
        _sanitizeJournalScalars(fresh);
        fresh.v = 6;
        fresh.createdAt = Number(fresh.createdAt) || Date.now();
        fresh.updatedAt = Number(fresh.updatedAt) || fresh.createdAt;
        delete fresh.loadWarning;
        delete fresh.originalSchemaVersion;
        return { ok: true, errors: [], journal: fresh, sourceVersion: version };
      }
      function parsePortfolioImport(input) {
        var payload = input;
        try {
          if (typeof payload === "string") payload = JSON.parse(payload, safeJsonReviver);
        } catch (_) {
          return { ok: false, errors: ["The selected file is not valid JSON."], journal: null };
        }
        if (!isPlainRecord(payload)) return { ok: false, errors: ["The selected JSON must contain an object."], journal: null };
        var record = null;
        var format = String(payload.format || "raw-portfolio");
        if (format === "alloflow-inquiry-interoperability-bundle") {
          var importedBundle = importPortableBundle(payload);
          if (!importedBundle.ok) return { ok: false, errors: importedBundle.errors, journal: null, format };
          record = importedBundle.portfolio;
        } else if (format === "alloflow-inquiry-portfolio") record = payload.journal;
        else if (payload.original) record = payload.original;
        else if (payload.raw && typeof payload.raw === "string") {
          try {
            record = JSON.parse(payload.raw, safeJsonReviver);
          } catch (_) {
            return { ok: false, errors: ["Recovery data contains invalid JSON."], journal: null, format: "recovery" };
          }
        } else record = payload;
        var normalized = normalizeImportedPortfolioRecord(record);
        normalized.format = format;
        if (normalized.ok) normalized.summary = {
          question: String(normalized.journal.questionTitle || "").slice(0, 160),
          claims: (normalized.journal.claims || []).length + (normalized.journal.designClaims || []).length + (normalized.journal.humanitiesPosition ? 1 : 0),
          evidence: (normalized.journal.evidenceCards || []).length + (normalized.journal.sources || []).length + (normalized.journal.capturedArtifacts || []).length,
          revisions: (normalized.journal.loopBacks || []).length
        };
        return normalized;
      }
      function mergeImportedJournal(current, incoming, mode) {
        var normalized = normalizeImportedPortfolioRecord(incoming);
        if (!normalized.ok) return { ok: false, errors: normalized.errors, journal: current };
        if (mode === "replace") {
          normalized.journal.updatedAt = Date.now();
          return { ok: true, errors: [], journal: normalized.journal };
        }
        var base = safeJsonClone(current) || emptyJournal();
        var imported = normalized.journal;
        Object.keys(emptyJournal()).filter(function(field) {
          return Array.isArray(emptyJournal()[field]);
        }).forEach(function(field) {
          var seen = {};
          var merged = [];
          (Array.isArray(base[field]) ? base[field] : []).concat(Array.isArray(imported[field]) ? imported[field] : []).forEach(function(item) {
            var fingerprint = item && item.id ? "id:" + item.id : "value:" + researchMediaHash(JSON.stringify(item || null));
            if (!seen[fingerprint]) {
              seen[fingerprint] = true;
              merged.push(item);
            }
          });
          base[field] = merged;
        });
        ["questionTitle", "activeLane", "activeMethodPack", "activeInquiryEpisodeId", "activeStage"].forEach(function(field) {
          if (!base[field] && imported[field]) base[field] = imported[field];
        });
        ["humanitiesPosition", "stakeholderProfile", "stakesAudience", "genreChoice"].forEach(function(field) {
          if (!base[field] && imported[field]) base[field] = imported[field];
        });
        base.stageNotes = Object.assign({}, isPlainRecord(imported.stageNotes) ? imported.stageNotes : {}, isPlainRecord(base.stageNotes) ? base.stageNotes : {});
        base.positionality = base.positionality && (base.positionality.text || base.positionality.audioBase64) ? base.positionality : imported.positionality;
        _sanitizeJournalScalars(base);
        base.v = 6;
        base.updatedAt = Date.now();
        return { ok: true, errors: [], journal: base };
      }
      function writeRecoverySnapshot(journal, reason) {
        try {
          return safeLocal(RECOVERY_STORAGE_KEY, JSON.stringify({ sourceVersion: journal && journal.v, backedUpAt: Date.now(), reason: reason || "manual", raw: JSON.stringify(journal || {}) })) === true;
        } catch (_) {
          return false;
        }
      }
      function readRecoverySnapshot() {
        try {
          var recovery = JSON.parse(safeLocal(RECOVERY_STORAGE_KEY) || "null", safeJsonReviver);
          if (!recovery) return { ok: false, errors: ["No recovery snapshot is available."], journal: null };
          return parsePortfolioImport(recovery);
        } catch (_) {
          return { ok: false, errors: ["The recovery snapshot is unreadable."], journal: null };
        }
      }
      function loadJournal() {
        var raw = safeLocal(STORAGE_KEY);
        if (!raw) return emptyJournal();
        try {
          var parsed = JSON.parse(raw, safeJsonReviver);
          if (Array.isArray(parsed)) {
            if (!safeLocal(RECOVERY_STORAGE_KEY)) {
              safeLocal(RECOVERY_STORAGE_KEY, JSON.stringify({ sourceVersion: null, backedUpAt: Date.now(), reason: "unexpected_array", raw }));
            }
            var badShape = emptyJournal();
            badShape.loadWarning = "Saved portfolio data had an unexpected list format. It is open read-only so the original data is not overwritten; download a recovery copy first.";
            return badShape;
          }
          if (!parsed || typeof parsed !== "object") return emptyJournal();
          var v = parsed.v;
          if (v === void 0 || v === null) {
            if (!safeLocal(RECOVERY_STORAGE_KEY)) {
              safeLocal(RECOVERY_STORAGE_KEY, JSON.stringify({ sourceVersion: null, backedUpAt: Date.now(), reason: "missing_version", raw }));
            }
            var missingVer = emptyJournal();
            missingVer.loadWarning = "Saved portfolio data is missing its version marker. It is open read-only so the original data is not overwritten.";
            return missingVer;
          }
          if (v !== 1 && v !== 2 && v !== 3 && v !== 4 && v !== 5 && v !== 6) {
            var future = emptyJournal();
            Object.keys(future).forEach(function(k) {
              if (k !== "v" && parsed[k] !== void 0) future[k] = parsed[k];
            });
            _sanitizeJournalScalars(future);
            future.loadWarning = "This portfolio was created by a newer AlloFlow version (v" + String(v) + "). It is open read-only so the original is not overwritten.";
            future.originalSchemaVersion = v;
            return future;
          }
          if (v < 6 && !safeLocal(RECOVERY_STORAGE_KEY)) {
            safeLocal(RECOVERY_STORAGE_KEY, JSON.stringify({
              sourceVersion: v,
              backedUpAt: Date.now(),
              raw
            }));
          }
          var fresh = emptyJournal();
          Object.keys(fresh).forEach(function(k) {
            if (parsed[k] === void 0) parsed[k] = fresh[k];
            else if (Array.isArray(fresh[k]) && !Array.isArray(parsed[k])) parsed[k] = [];
          });
          _sanitizeJournalScalars(parsed);
          if (v === 1 || v === 2) {
            if (Array.isArray(parsed.constraintMatrix)) {
              parsed.constraintMatrix = parsed.constraintMatrix.map(function(row) {
                if (!row || typeof row !== "object") return row;
                if (row.unit === void 0) row.unit = "";
                return row;
              });
            }
            if (Array.isArray(parsed.tradeOffLedger)) {
              parsed.tradeOffLedger = parsed.tradeOffLedger.map(function(row) {
                if (!row || typeof row !== "object") return row;
                if (row.sacrificedCriterion === void 0) row.sacrificedCriterion = null;
                if (row.whoseInterestThisServes === void 0) row.whoseInterestThisServes = "";
                if (row.acceptedPriorityRank === void 0) row.acceptedPriorityRank = null;
                return row;
              });
            }
          }
          if (v === 1 || v === 2 || v === 3) {
            if (parsed.positionality && parsed.positionality.text && Array.isArray(parsed.positionalitySnapshots) && parsed.positionalitySnapshots.length === 0) {
              parsed.positionalitySnapshots = [{
                v: 1,
                ts: parsed.positionality.ts || Date.now(),
                materialRelationshipText: parsed.positionality.text || "",
                visibilityField: "",
                obscuringField: "",
                whoseStandpointIsStructurallyAbsentText: "",
                partialIncorporationCommitmentsText: "",
                epistemicStatus: "",
                audioBase64: parsed.positionality.audioBase64 || null,
                durationS: parsed.positionality.durationS || 0,
                devLevelMode: "structured"
              }];
            }
          }
          if (v <= 5 && parsed.activeMethodPack && Array.isArray(parsed.inquiryEpisodes) && parsed.inquiryEpisodes.length === 0) {
            var migratedPack = methodPackById(parsed.activeMethodPack);
            if (migratedPack) {
              var migratedEpisodeId = researchId("episode_migrated_");
              var migratedAt = parsed.updatedAt || parsed.createdAt || Date.now();
              parsed.inquiryEpisodes = [{
                id: migratedEpisodeId,
                methodPackId: migratedPack.id,
                laneId: migratedPack.laneId,
                startedAt: migratedAt,
                questionAtStart: String(parsed.questionTitle || "").slice(0, 240),
                migratedFromSchema: v
              }];
              parsed.activeInquiryEpisodeId = migratedEpisodeId;
              var linkedHistory = false;
              parsed.methodPackHistory = (parsed.methodPackHistory || []).map(function(entry) {
                if (!linkedHistory && entry && entry.id === migratedPack.id && !entry.episodeId) {
                  linkedHistory = true;
                  return Object.assign({}, entry, { episodeId: migratedEpisodeId });
                }
                return entry;
              });
              if (!linkedHistory) parsed.methodPackHistory.push({ id: migratedPack.id, laneId: migratedPack.laneId, episodeId: migratedEpisodeId, selectedAt: migratedAt });
            }
          }
          if (Array.isArray(parsed.capturedArtifacts)) {
            parsed.capturedArtifacts = parsed.capturedArtifacts.map(function(artifact) {
              if (!artifact) return artifact;
              if (artifact.integrationContract && (!artifact.integrationContract.reviewedAt || !artifact.integrationContract.reviewAfter)) {
                return Object.assign({}, artifact, {
                  integrationContractStatus: "legacy_contract",
                  legacyProvenance: artifact.legacyProvenance || { status: "legacy_contract", reason: "Contract snapshot predates freshness metadata; recorded fields are preserved but review dates remain unknown." }
                });
              }
              if (artifact.integrationContract || artifact.integrationContractStatus === "legacy") return artifact;
              return Object.assign({}, artifact, {
                integrationContractStatus: "legacy",
                legacyProvenance: artifact.legacyProvenance || { status: "legacy", reason: "Captured before AlloFlow Tool Integration Contract v1; original tool metadata remains unknown." }
              });
            });
          }
          parsed.v = 6;
          parsed.aiCallCount = 0;
          parsed.sessionStartedAt = Date.now();
          return parsed;
        } catch (_) {
          if (!safeLocal(RECOVERY_STORAGE_KEY)) {
            safeLocal(RECOVERY_STORAGE_KEY, JSON.stringify({ sourceVersion: null, backedUpAt: Date.now(), reason: "corrupt_json", raw }));
          }
          var corrupt = emptyJournal();
          corrupt.loadWarning = "Saved portfolio data could not be read cleanly. It is open read-only so the original data is not overwritten; download a recovery copy first.";
          return corrupt;
        }
      }
      var _journalSaveSeq = 0;
      function invalidateJournalSaves() {
        _journalSaveSeq += 1;
      }
      var _persistedResearchMediaIds = /* @__PURE__ */ new Set();
      function saveJournal(journal, onAsyncSettled) {
        if (!journal || journal.loadWarning) return false;
        try {
          var saveSeq = ++_journalSaveSeq;
          var snapshot = Object.assign({}, journal);
          delete snapshot.originalSchemaVersion;
          snapshot.updatedAt = Date.now();
          var extracted = extractLargeResearchMedia(snapshot);
          var serialized = JSON.stringify(snapshot);
          var savedInline = safeLocal(STORAGE_KEY, serialized) === true;
          if (window.indexedDB && extracted.entries.length) {
            if (!savedInline && extracted.entries.every(function(entry) {
              return entry && entry.id && _persistedResearchMediaIds.has(entry.id);
            })) {
              savedInline = safeLocal(STORAGE_KEY, JSON.stringify(extracted.journal)) === true;
            }
            persistResearchMedia(extracted).then(function(stored) {
              if (stored) {
                extracted.entries.forEach(function(entry) {
                  if (entry && entry.id) _persistedResearchMediaIds.add(entry.id);
                });
              }
              if (stored && saveSeq === _journalSaveSeq) {
                var offloadedOk = safeLocal(STORAGE_KEY, JSON.stringify(extracted.journal)) === true;
                if (typeof onAsyncSettled === "function") onAsyncSettled(offloadedOk, saveSeq);
              } else if (!savedInline && typeof onAsyncSettled === "function" && saveSeq === _journalSaveSeq) {
                onAsyncSettled(false, saveSeq);
              }
            }).catch(function() {
              if (!savedInline && typeof onAsyncSettled === "function" && saveSeq === _journalSaveSeq) {
                onAsyncSettled(false, saveSeq);
              }
            });
          }
          return savedInline;
        } catch (_) {
          return false;
        }
      }
      var SHARED_STOP_WORDS = /* @__PURE__ */ new Set([
        "the",
        "a",
        "an",
        "is",
        "of",
        "to",
        "in",
        "it",
        "that",
        "this",
        "and",
        "or",
        "but",
        "i",
        "my",
        "we",
        "our",
        "because",
        "so",
        "for",
        "on",
        "with",
        "at",
        "as",
        "then",
        "than",
        "my",
        "your",
        "its"
      ]);
      var PLACEHOLDER_BLACKLIST = ["test", "testing", "asdf", "idk", "untitled", "lorem ipsum", "placeholder", "science thing", "dunno", "whatever", "idc", "none", "nothing", "n/a", "na", "skip", "pass", "blah"];
      var KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];
      function hasNonLatinScript(text) {
        if (!text || typeof text !== "string") return false;
        return /[^\u0000-\u024F\s\d.,!?;:'"()\-\u2013\u2014\/\\[\]{}@#$%^&*_+=~`<>|\u00A0-\u00BF]/u.test(text);
      }
      function isCjkOrNoSpaceScript(text) {
        if (!text || typeof text !== "string") return false;
        return /[\u3040-\u30FF\u3400-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF\u0E00-\u0E7F]/.test(text);
      }
      function isPlausibleProse(text, minChars, opts) {
        opts = opts || {};
        var t = (text || "").trim();
        var cjkNoSpace = isCjkOrNoSpaceScript(t) && !/\s/.test(t);
        var effMinChars = cjkNoSpace ? Math.min(minChars, Math.max(4, Math.ceil(minChars * 0.45))) : minChars;
        if (t.length < effMinChars) return { ok: false, reason: "too_short" };
        var allLetters = t.toLowerCase().match(/\p{L}/gu) || [];
        var distinctLetters = new Set(allLetters).size;
        var minDistinct = cjkNoSpace ? 3 : 4;
        if (distinctLetters < minDistinct) return { ok: false, reason: "low_letter_diversity" };
        if (/(.)\1{5,}/.test(t)) return { ok: false, reason: "char_run_repeat" };
        var minTokens = opts.minTokens || 2;
        var tokens;
        if (cjkNoSpace) {
          if (allLetters.length < Math.max(4, minTokens * 2)) return { ok: false, reason: "too_few_words" };
          tokens = allLetters;
        } else {
          tokens = t.split(/\s+/).filter(function(w) {
            return /\p{L}/u.test(w);
          });
          if (tokens.length < minTokens) return { ok: false, reason: "too_few_words" };
          if (tokens.length >= 4) {
            var normToks = tokens.map(function(w) {
              return w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
            }).filter(Boolean);
            var uniqueToks = new Set(normToks);
            if (uniqueToks.size < Math.min(3, normToks.length)) return { ok: false, reason: "repetitive_tokens" };
            if (!hasNonLatinScript(t)) {
              var blSet = new Set(PLACEHOLDER_BLACKLIST);
              var realToks = normToks.filter(function(w) {
                if (blSet.has(w) || SHARED_STOP_WORDS.has(w)) return false;
                if (w.length >= 5 && !/[aeiouy0-9]/.test(w)) return false;
                return w.length >= 2;
              });
              if (realToks.length < 2) return { ok: false, reason: "placeholder_phrase" };
            }
          }
        }
        var lower = t.toLowerCase();
        for (var r = 0; r < KEYBOARD_ROWS.length; r++) {
          var row = KEYBOARD_ROWS[r];
          for (var i = 0; i < row.length - 4; i++) {
            if (lower.indexOf(row.slice(i, i + 5)) !== -1) return { ok: false, reason: "keyboard_mash" };
          }
        }
        for (var b = 0; b < PLACEHOLDER_BLACKLIST.length; b++) {
          var bl = PLACEHOLDER_BLACKLIST[b];
          if (lower === bl || lower.indexOf(bl + " ") === 0) return { ok: false, reason: "placeholder_phrase" };
        }
        return { ok: true };
      }
      function normalizeForCompare(s) {
        if (!s || typeof s !== "string") return "";
        var out = s;
        try {
          out = out.normalize("NFKC");
        } catch (_) {
        }
        out = out.toLowerCase();
        out = out.replace(/[‘’]/g, "'");
        out = out.replace(/[“”]/g, '"');
        out = out.replace(/[–—]/g, "-");
        out = out.replace(/\s+/g, " ");
        return out.trim();
      }
      function tokenJaccard(a, b) {
        function toks(s) {
          var set = /* @__PURE__ */ new Set();
          var norm = normalizeForCompare(s);
          if (isCjkOrNoSpaceScript(norm) && !/\s/.test(norm)) {
            var chars = norm.match(/\p{L}/gu) || [];
            for (var i = 0; i < chars.length - 1; i++) set.add(chars[i] + chars[i + 1]);
            if (set.size === 0) chars.forEach(function(c) {
              set.add(c);
            });
            return set;
          }
          norm.split(/[^\p{L}\p{N}]+/u).forEach(function(w) {
            if (w.length > 2 && !SHARED_STOP_WORDS.has(w)) set.add(w);
          });
          return set;
        }
        var A = toks(a), B = toks(b);
        if (A.size === 0 || B.size === 0) return 0;
        var inter = 0;
        A.forEach(function(x) {
          if (B.has(x)) inter++;
        });
        return inter / (A.size + B.size - inter);
      }
      var MECHANISM_VERBS = [
        "cause",
        "causes",
        "make",
        "makes",
        "carry",
        "carries",
        "transfer",
        "transfers",
        "block",
        "blocks",
        "depend",
        "depends",
        "vary",
        "varies",
        "increase",
        "increases",
        "decrease",
        "decreases",
        "conduct",
        "conducts",
        "radiate",
        "radiates",
        "absorb",
        "absorbs",
        "reflect",
        "reflects",
        "affect",
        "affects",
        "influence",
        "influences",
        "trigger",
        "triggers",
        "prevent",
        "prevents",
        "enable",
        "enables",
        "flow",
        "flows",
        "move",
        "moves",
        "push",
        "pushes",
        "pull",
        "pulls",
        "heat",
        "heats",
        "cool",
        "cools",
        "grow",
        "grows",
        "shrink",
        "shrinks",
        "stop",
        "stops",
        "slow",
        "slows",
        "speed",
        "speeds"
      ];
      var PERSPECTIVE_MARKERS_RE = /\b(could|might|someone|alternatively|on the other hand|instead|rather|another way|disagree|opposing|critic|maybe|perhaps|some would say)\b/i;
      if (!window.ResearchHub) {
        window.ResearchHub = {
          _lanes: /* @__PURE__ */ Object.create(null),
          _order: [],
          _educatorView: null,
          registerLane: function(id, config) {
            if (!isSafeRegistryKey(id) || !config || typeof config !== "object") return;
            config.id = id;
            if (!config.label) config.label = id;
            if (!config.stages) config.stages = [];
            if (!config.touchpoints) config.touchpoints = [];
            this._lanes[id] = config;
            if (this._order.indexOf(id) === -1) this._order.push(id);
            console.log("[ResearchHub] Registered lane: " + id);
          },
          getLane: function(id) {
            return isSafeRegistryKey(id) && this._lanes[id] || null;
          },
          getLanes: function() {
            var self2 = this;
            return this._order.map(function(id) {
              return self2._lanes[id];
            }).filter(Boolean);
          },
          // V2: educator-view registry — a plugin (research_hub_educator_module.js)
          // registers a dashboard renderer here; the Hub renders it when the
          // header toggle is on. Single registration; last-write-wins so the
          // plugin can hot-reload during dev. The Hub falls back to a tiny
          // placeholder when no educator view is registered.
          registerEducatorView: function(config) {
            if (!config || typeof config.render !== "function") return;
            this._educatorView = config;
            console.log("[ResearchHub] Registered educator view");
          },
          getEducatorView: function() {
            return this._educatorView;
          },
          __tier: 1
        };
      }
      window.ResearchHub.captureArtifact = queueResearchCapture;
      window.ResearchHub.getCaptureInboxCount = function() {
        return readCaptureInbox().length;
      };
      window.ResearchHub.registerToolIntegration = registerToolIntegration;
      window.ResearchHub.registerCaptureSanitizer = registerCaptureSanitizer;
      window.ResearchHub.getToolIntegrations = function() {
        return safeJsonClone(registeredToolIntegrations) || {};
      };
      window.ResearchHub.getIntegrationHealth = function(artifacts) {
        return summarizeIntegrationHealth(artifacts);
      };
      window.ResearchHub.getStorageHealth = function(journal) {
        return researchStorageHealth(journal);
      };
      var PLACEHOLDER_LANES = [
        {
          id: "scientific",
          label: _alloE2T("research_hub.ui.scientific_inquiry", "Scientific Inquiry"),
          tagline: _alloE2T("research_hub.ui.lane_tagline_scientific", "Phenomenon Workbench"),
          icon: "\u{1F52C}",
          gradFrom: "from-cyan-50",
          gradTo: "to-blue-50",
          border: "border-cyan-600",
          titleColor: "text-cyan-800",
          descColor: "text-cyan-700",
          blurb: _alloE2T("research_hub.ui.lane_blurb_scientific", "Notice a phenomenon, draft a model, pick from observational, experimental, modeling, or comparative methods, then loop back as evidence accumulates."),
          stages: [],
          touchpoints: [],
          _placeholder: true
        },
        {
          id: "engineering",
          label: _alloE2T("research_hub.ui.engineering_design", "Engineering Design"),
          tagline: _alloE2T("research_hub.ui.lane_tagline_engineering", "Design Studio"),
          icon: "\u{1F6E0}\uFE0F",
          gradFrom: "from-amber-50",
          gradTo: "to-orange-50",
          border: "border-amber-600",
          titleColor: "text-amber-800",
          descColor: "text-amber-700",
          blurb: _alloE2T("research_hub.ui.lane_blurb_engineering", "Define a problem with criteria and constraints, model and prototype, log trade-offs in a designer\u2019s notebook, and communicate to real stakeholders."),
          stages: [],
          touchpoints: [],
          _placeholder: true
        },
        {
          id: "humanities",
          label: _alloE2T("research_hub.ui.humanities_social_research", "Humanities & Social Research"),
          tagline: _alloE2T("research_hub.ui.lane_tagline_humanities", "Inquiry Studio"),
          icon: "\u{1F4DA}",
          gradFrom: "from-rose-50",
          gradTo: "to-pink-50",
          border: "border-rose-600",
          titleColor: "text-rose-800",
          descColor: "text-rose-700",
          blurb: _alloE2T("research_hub.ui.lane_blurb_humanities", "Author a contestable question, name your standpoint, evaluate sources laterally (SIFT), and build a claim-evidence-warrant chain ending in a public argument or informed action."),
          stages: [],
          touchpoints: [],
          _placeholder: true
        }
      ];
      var METHOD_PACKS = [
        {
          id: "scientific_investigation",
          laneId: "scientific",
          label: _alloE2T("research_hub.ui.scientific_investigation", "Scientific Investigation"),
          family: _alloE2T("research_hub.ui.method_family_empirical", "Empirical inquiry"),
          icon: "\u{1F52C}",
          color: "#0e7490",
          border: "#67e8f9",
          background: "linear-gradient(145deg,#ecfeff,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_scientific", "Observe a phenomenon, compare explanations, choose a method, and revise a model as measurable evidence accumulates."),
          rigor: _alloE2T("research_hub.ui.method_rigor_scientific", "Rigor means traceable observations, explicit variables and uncertainty, alternative explanations, and reproducible reasoning."),
          bestFor: _alloE2T("research_hub.ui.method_best_scientific", "Explaining patterns and phenomena")
        },
        {
          id: "engineering_design",
          laneId: "engineering",
          label: _alloE2T("research_hub.ui.engineering_design", "Engineering Design"),
          family: _alloE2T("research_hub.ui.method_family_design", "Design inquiry"),
          icon: "\u{1F6E0}\uFE0F",
          color: "#b45309",
          border: "#fcd34d",
          background: "linear-gradient(145deg,#fffbeb,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_engineering", "Define a need with stakeholders, criteria, and constraints; prototype; test; and document trade-offs and iteration."),
          rigor: _alloE2T("research_hub.ui.method_rigor_engineering", "Rigor means measurable criteria, testable prototypes, transparent trade-offs, failure analysis, and stakeholder accountability."),
          bestFor: _alloE2T("research_hub.ui.method_best_engineering", "Solving constrained problems")
        },
        {
          id: "humanistic_interpretation",
          laneId: "humanities",
          label: _alloE2T("research_hub.ui.humanistic_interpretation", "Humanistic Interpretation"),
          family: _alloE2T("research_hub.ui.method_family_interpretive", "Interpretive inquiry"),
          icon: "\u{1F4DA}",
          color: "#be123c",
          border: "#fda4af",
          background: "linear-gradient(145deg,#fff1f2,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_humanistic", "Interpret texts, images, events, or cultural artifacts through competing framings while attending to context and positionality."),
          rigor: _alloE2T("research_hub.ui.method_rigor_humanistic", "Rigor means close reading, contextualized sources, competing interpretations, warranted claims, and limits stated plainly."),
          bestFor: _alloE2T("research_hub.ui.method_best_humanistic", "Interpreting meaning, culture, and history")
        },
        {
          id: "community_qualitative",
          laneId: "humanities",
          label: _alloE2T("research_hub.ui.community_qualitative_inquiry", "Community & Qualitative Inquiry"),
          family: _alloE2T("research_hub.ui.method_family_situated", "Situated inquiry"),
          icon: "\u{1F5E3}\uFE0F",
          color: "#9d174d",
          border: "#f9a8d4",
          background: "linear-gradient(145deg,#fdf2f8,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_qualitative", "Study lived experience and community perspectives through ethical, contextualized accounts without treating one voice as universal."),
          rigor: _alloE2T("research_hub.ui.method_rigor_qualitative", "Rigor means ethical sourcing, transparent selection, discrepant cases, reflexivity, and clear limits on what accounts can establish."),
          bestFor: _alloE2T("research_hub.ui.method_best_qualitative", "Understanding experiences and perspectives")
        },
        {
          id: "civic_policy",
          laneId: "humanities",
          label: _alloE2T("research_hub.ui.civic_policy_inquiry", "Civic & Policy Inquiry"),
          family: _alloE2T("research_hub.ui.method_family_public", "Public inquiry"),
          icon: "\u{1F3DB}\uFE0F",
          color: "#6d28d9",
          border: "#c4b5fd",
          background: "linear-gradient(145deg,#f5f3ff,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_civic", "Examine a public problem, competing interests, institutional choices, evidence, consequences, and feasible alternatives."),
          rigor: _alloE2T("research_hub.ui.method_rigor_civic", "Rigor means stakeholder and power analysis, credible evidence, counterarguments, trade-offs, and accountable recommendations."),
          bestFor: _alloE2T("research_hub.ui.method_best_civic", "Reasoning about public choices and consequences")
        },
        {
          id: "creative_cultural",
          laneId: "humanities",
          label: _alloE2T("research_hub.ui.creative_cultural_inquiry", "Creative & Cultural Inquiry"),
          family: _alloE2T("research_hub.ui.method_family_artifact", "Artifact inquiry"),
          icon: "\u{1F3A8}",
          color: "#c2410c",
          border: "#fdba74",
          background: "linear-gradient(145deg,#fff7ed,#ffffff)",
          blurb: _alloE2T("research_hub.ui.method_blurb_creative", "Investigate how form, medium, audience, context, and cultural position shape what an artifact makes visible or possible."),
          rigor: _alloE2T("research_hub.ui.method_rigor_creative", "Rigor means attention to form and context, evidence from the artifact, multiple plausible readings, and no mind-reading of creators."),
          bestFor: _alloE2T("research_hub.ui.method_best_creative", "Analyzing art, media, and cultural artifacts")
        }
      ];
      function methodPackById(id) {
        return METHOD_PACKS.filter(function(pack) {
          return pack.id === id;
        })[0] || null;
      }
      function defaultMethodPackForLane(laneId) {
        return METHOD_PACKS.filter(function(pack) {
          return pack.laneId === laneId;
        })[0] || null;
      }
      var METHOD_MATCH_RULES = [
        { id: "civic_policy", reason: _alloE2T("research_hub.ui.method_match_civic", "Your question centers public choices, institutions, power, stakeholders, or policy consequences."), terms: [[/\b(policy|policies|law|regulation|government|council|policymaker|public decision)\b/i, 4], [/\b(who benefits|who bears|power|justice|rights|public|institution)\b/i, 3]] },
        { id: "community_qualitative", reason: _alloE2T("research_hub.ui.method_match_qualitative", "Your question centers lived experience, community accounts, voices, or differently situated perspectives."), terms: [[/\b(interview|lived experience|community account|testimony|participant|voices?)\b/i, 4], [/\b(community|experience|perspective|people describe|accounts?)\b/i, 2]] },
        { id: "creative_cultural", reason: _alloE2T("research_hub.ui.method_match_creative", "Your question centers form, medium, audience, art, media, or a cultural artifact."), terms: [[/\b(art|artwork|film|music|poem|image|media|artifact|medium|creative work)\b/i, 4], [/\b(form|audience|aesthetic|visual|performance)\b/i, 2]] },
        { id: "humanistic_interpretation", reason: _alloE2T("research_hub.ui.method_match_humanistic", "Your question centers meaning, history, culture, memory, texts, or competing interpretations."), terms: [[/\b(interpret|meaning|history|historical|archive|memory|narrative|text)\b/i, 3], [/\b(culture|cultural|whose perspective|foreground|obscure)\b/i, 2]] },
        { id: "engineering_design", reason: _alloE2T("research_hub.ui.method_match_engineering", "Your question centers designing, building, testing, or improving a solution under constraints."), terms: [[/\b(design|build|prototype|constraint|criteria|solution)\b/i, 4], [/\b(improve|solve|how might)\b/i, 1]] },
        { id: "scientific_investigation", reason: _alloE2T("research_hub.ui.method_match_scientific", "Your question centers measurable patterns, variables, experiments, causes, or explanations of a phenomenon."), terms: [[/\b(experiment|variable|measure|data|phenomenon|observation)\b/i, 4], [/\b(pattern|cause|effect|predict|compare|why)\b/i, 2]] }
      ];
      function matchMethodPackForQuestion(question) {
        var text = String(question || "").trim();
        if (!text) return null;
        var ranked = METHOD_MATCH_RULES.map(function(rule, order) {
          var score = rule.terms.reduce(function(sum, pair) {
            return sum + (pair[0].test(text) ? pair[1] : 0);
          }, 0);
          return { rule, score, order };
        }).filter(function(row) {
          return row.score > 0;
        });
        ranked.sort(function(a, b) {
          return b.score - a.score || a.order - b.order;
        });
        if (!ranked.length || ranked[0].score < 2) return null;
        var pack = methodPackById(ranked[0].rule.id);
        if (!pack) return null;
        return {
          packId: pack.id,
          laneId: pack.laneId,
          icon: pack.icon,
          label: pack.label,
          reason: ranked[0].rule.reason,
          score: ranked[0].score
        };
      }
      function applyMethodPackSelection(prev, packId, nowValue, makeId) {
        var pack = methodPackById(packId);
        if (!pack) return prev;
        var now = nowValue || Date.now();
        var idFactory = makeId || function() {
          return researchId("episode_");
        };
        var next = Object.assign({}, prev);
        var history = Array.isArray(prev.methodPackHistory) ? prev.methodPackHistory.slice() : [];
        var episodes = Array.isArray(prev.inquiryEpisodes) ? prev.inquiryEpisodes.slice() : [];
        var sameEpisode = prev.activeMethodPack === pack.id && prev.activeInquiryEpisodeId;
        var episodeId = sameEpisode ? prev.activeInquiryEpisodeId : idFactory();
        if (!sameEpisode) {
          episodes.push({ id: episodeId, methodPackId: pack.id, laneId: pack.laneId, startedAt: now, questionAtStart: String(prev.questionTitle || "").slice(0, 240) });
          history.push({ id: pack.id, laneId: pack.laneId, episodeId, selectedAt: now });
        }
        next.activeMethodPack = pack.id;
        next.activeInquiryEpisodeId = episodeId;
        next.inquiryEpisodes = episodes;
        next.methodPackHistory = history;
        next.activeLane = pack.laneId;
        next.activeStage = null;
        next.updatedAt = now;
        return next;
      }
      function resolveLanes() {
        var registered = window.ResearchHub && window.ResearchHub.getLanes ? window.ResearchHub.getLanes() : [];
        var byId = /* @__PURE__ */ Object.create(null);
        registered.forEach(function(L) {
          byId[L.id] = L;
        });
        return PLACEHOLDER_LANES.map(function(P) {
          return byId[P.id] || P;
        }).concat(registered.filter(function(L) {
          return PLACEHOLDER_LANES.every(function(P) {
            return P.id !== L.id;
          });
        }));
      }
      function safeJsonParse(s) {
        if (!s || typeof s !== "string") return null;
        var trimmed = s.trim();
        var fenced = /^```(?:json)?\s*([\s\S]*?)\s*```\s*$/.exec(trimmed);
        if (fenced) trimmed = fenced[1].trim();
        try {
          return JSON.parse(trimmed, safeJsonReviver);
        } catch (_) {
        }
        var braceStart = trimmed.indexOf("{");
        var braceEnd = trimmed.lastIndexOf("}");
        if (braceStart >= 0 && braceEnd > braceStart) {
          try {
            return JSON.parse(trimmed.slice(braceStart, braceEnd + 1), safeJsonReviver);
          } catch (_) {
          }
        }
        return null;
      }
      var FOOTGUN_KEY_PATTERNS = [
        /^suggested[_-]/i,
        /^one[_-]revision/i,
        /^rewrite(_|$)/i,
        /^improved[_-]/i,
        /^better[_-]/i,
        /^proposed[_-]/i,
        /^corrected[_-]/i,
        /^relabel/i,
        /^the[_-]alternative$/i,
        /^the[_-]correct/i,
        /^should[_-](be|instead|use)/i,
        /^revised[_-]claim/i,
        /^assumption$/i,
        // free-text completion smell — use *_questions
        /^warrant$/i,
        /^calibration$/i,
        /^observation$/i,
        /^rationale$/i,
        /^summary$/i,
        // completion-shaped (replaced by quoted_snippet + questions)
        /^interpretation$/i,
        /^reading$/i,
        /^why[_-]relevant$/i,
        /^what[_-]changed[_-]well$/i,
        /^confidence[_-]calibration[_-]note$/i,
        /^coverage[_-]note$/i,
        /^label[_-]question$/i,
        // singular variant — must be plural questions[]
        // Tier-3 Engineering Design lane FOOTGUN extensions — at SUBSTRATE level
        // so future lanes (Humanities, Math) inherit. These are noun-phrase
        // completions specific to engineering output (the AI proposing or
        // approving a design / candidate / fix) that the lane prompts explicitly
        // forbid; the substrate strip is the last line of defense if a model
        // ignores the prompt. (/^proposed[_-]/i is already listed above.)
        /^recommended[_-]/i,
        // recommended_constraint / recommended_candidate
        /^try[_-]this/i,
        // imperative-verb output
        /^better[_-]candidate/i,
        /^optimal[_-]/i,
        /^pick[_-]/i,
        // pick_winner / pick_a_candidate
        /^well[_-]fitted/i,
        // approval verdict
        /^design[_-]is[_-]sound/i,
        // approval verdict
        /^ready[_-]to[_-]ship/i,
        // approval verdict
        /^meets[_-]all[_-]criteria[_-]judgment$/i,
        // approval verdict
        /^correct[_-]priority/i,
        // tradeoff_inverter (V2) guard
        /^better[_-]tradeoff/i,
        /^should[_-]sacrifice/i,
        /^suggested[_-]fix/i,
        /^corrected[_-]cause/i,
        /^improvement$/i,
        // completion noun
        /^dominated[_-]judgment$/i,
        // Tier-4 Humanities & Social Research lane FOOTGUN extensions at SUBSTRATE
        // level so this is the LAST line of defense against AI outputs that would
        // name scholars, summarize sources, judge tiers, polish prose, or assert
        // false balance. Honor the Tier-1 prohibition: "Counter-Evidence Hunters
        // that name specific scholars or sources" must never be permitted.
        /^suggested[_-]framing/i,
        /^better[_-]framing/i,
        /^scholar[_-]/i,
        // any scholar-shaped key
        /^according[_-]to/i,
        // attribution-shaped key
        /^as[_-](argued|noted|claimed)[_-]by/i,
        /^school[_-]of[_-]thought/i,
        /^theorist/i,
        /^attributed[_-]to/i,
        /^source[_-]summary$/i,
        // refusing source-summary keeps SIFT load-bearing
        /^source[_-]credibility[_-]judgment/i,
        /^suggested[_-]warrant/i,
        /^proposed[_-]warrant/i,
        /^better[_-]thesis/i,
        /^suggested[_-]thesis/i,
        /^thesis$/i,
        // completion noun
        /^suggested[_-]positionality/i,
        /^inferred[_-]identity/i,
        /^balanced[_-]view$/i,
        // false-balance verdict
        /^both[_-]sides/i,
        // false-balance verdict
        /^the[_-]other[_-]side$/i,
        /^accurate[_-]reading$/i,
        // approval verdict
        /^correct[_-]interpretation/i,
        /^correct[_-]positionality/i,
        /^suggested[_-]tier/i,
        // refuse AI assigning SIFT tiers
        /^source[_-]should[_-]be[_-]tier/i,
        /^drafted[_-]/i,
        // composition drafting
        /^polished[_-]/i,
        /^the[_-]stronger[_-]reading/i,
        /^objective[_-]view/i,
        /^balanced[_-]take/i,
        /^well[_-]warranted/i,
        // approval verdict
        /^standing[_-]earned[_-]judgment$/i,
        /^expert[_-]opinion/i,
        /^quote$/i,
        // completion noun (AI quoting from invented scholars)
        /^citation[_-]suggestion/i,
        /^proposed[_-]qualifier/i,
        /^proposed[_-]rebuttal/i
      ];
      function stripPedagogicalFootguns(obj, depth) {
        if (depth === void 0) depth = 0;
        if (depth > 6 || obj === null || typeof obj !== "object") return obj;
        if (Array.isArray(obj)) return obj.map(function(x) {
          return stripPedagogicalFootguns(x, depth + 1);
        });
        var out = {};
        Object.keys(obj).forEach(function(k) {
          for (var i = 0; i < FOOTGUN_KEY_PATTERNS.length; i++) {
            if (FOOTGUN_KEY_PATTERNS[i].test(k)) return;
          }
          out[k] = stripPedagogicalFootguns(obj[k], depth + 1);
        });
        return out;
      }
      var CAUSAL_CONCLUSION_RE = /\b(because|therefore|since|thus|hence)\b/i;
      function _rhUnicodeWordTokens(s) {
        var raw = String(s || "").normalize("NFKC").trim();
        if (!raw) return [];
        try {
          if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
            var seg = new Intl.Segmenter(void 0, { granularity: "word" });
            var out = [];
            for (var part of seg.segment(raw)) {
              if (part.isWordLike) {
                var tok = part.segment.toLowerCase().replace(/^'+|'+$/g, "");
                if (tok) out.push(tok);
              }
            }
            return out;
          }
        } catch (_) {
        }
        return (raw.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu) || []).map(function(w) {
          return w.replace(/^'+|'+$/g, "");
        }).filter(Boolean);
      }
      function wordCount(s) {
        if (!s || typeof s !== "string") return 0;
        return _rhUnicodeWordTokens(s).length;
      }
      function enforceQuestionFormat(obj, depth, telemetry) {
        if (!telemetry) telemetry = { rejected: 0, fixedKeys: [] };
        if (depth === void 0) depth = 0;
        if (depth > 6 || obj === null || typeof obj !== "object") return obj;
        if (Array.isArray(obj)) {
          return obj.map(function(x) {
            return enforceQuestionFormat(x, depth + 1, telemetry);
          });
        }
        var out = {};
        Object.keys(obj).forEach(function(k) {
          var v = obj[k];
          if (/question/i.test(k) && Array.isArray(v)) {
            var flattened = v.map(function(item) {
              if (!item || typeof item !== "object" || Array.isArray(item)) return item;
              var hasNested = Object.keys(item).some(function(ik) {
                var iv = item[ik];
                return Array.isArray(iv) || iv && typeof iv === "object";
              });
              if (hasNested) return enforceQuestionFormat(item, depth + 1, telemetry);
              var textKeys = ["question", "text", "prompt", "q"];
              for (var ti = 0; ti < textKeys.length; ti++) {
                if (typeof item[textKeys[ti]] === "string" && item[textKeys[ti]].trim()) return item[textKeys[ti]];
              }
              telemetry.rejected += 1;
              telemetry.fixedKeys.push(k);
              return null;
            }).filter(function(item) {
              return item !== null && item !== void 0;
            });
            var cleaned = flattened.filter(function(item) {
              if (item && typeof item === "object" && !Array.isArray(item)) return true;
              if (typeof item !== "string") {
                telemetry.rejected += 1;
                telemetry.fixedKeys.push(k);
                return false;
              }
              var trimmed = item.trim();
              if (!trimmed.endsWith("?")) {
                telemetry.rejected += 1;
                telemetry.fixedKeys.push(k);
                return false;
              }
              if (wordCount(trimmed) > 25) {
                telemetry.rejected += 1;
                telemetry.fixedKeys.push(k);
                return false;
              }
              if (CAUSAL_CONCLUSION_RE.test(trimmed)) {
                telemetry.rejected += 1;
                telemetry.fixedKeys.push(k);
                return false;
              }
              return true;
            });
            out[k] = cleaned;
          } else {
            out[k] = enforceQuestionFormat(v, depth + 1, telemetry);
          }
        });
        return out;
      }
      function aiScalarText(value) {
        if (typeof value === "string") return value;
        if (typeof value === "number" || typeof value === "boolean") return String(value);
        if (!value || typeof value !== "object" || Array.isArray(value)) return "";
        var keys = ["text", "value", "label", "question", "prompt", "name", "shape", "description"];
        for (var i = 0; i < keys.length; i++) {
          if (typeof value[keys[i]] === "string" && value[keys[i]].trim()) return value[keys[i]];
        }
        return "";
      }
      function newTraceId() {
        try {
          if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
        } catch (_) {
        }
        return "rh-" + Math.floor((window.performance && performance.now ? performance.now() : Date.now()) * 1e3).toString(36);
      }
      function SuggestionBadge(props) {
        var label = props.label || _alloE2T("research_hub.ui.ai_suggestion_not_verdict", "AI suggestion \u2014 not a verdict");
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "rh-callout",
            role: "note",
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: 800,
              background: "#fef3c7",
              color: "#92400e",
              border: "1px solid #fbbf24",
              textTransform: "uppercase",
              letterSpacing: "0.4px"
            }
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4A1}"),
          /* @__PURE__ */ React.createElement("span", null, label)
        );
      }
      function ExemplarPair(props) {
        var bt = useResearchBionic();
        var t = props.t || function(k) {
          return k;
        };
        var criterion = props.criterion || "";
        var strongExample = props.strongExample || "";
        var weakExample = props.weakExample || "";
        var onJudgment = props.onJudgment;
        var initialChoice = props.initialChoice || null;
        var initialReasoning = props.initialReasoning || "";
        var _c = useState(initialChoice);
        var choice = _c[0];
        var setChoice = _c[1];
        var _r = useState(initialReasoning);
        var reasoning = _r[0];
        var setReasoning = _r[1];
        var _rec = useState(false);
        var recorded = _rec[0];
        var setRecorded = _rec[1];
        useEffect(function() {
          setChoice(initialChoice);
          setReasoning(initialReasoning);
          setRecorded(false);
        }, [initialChoice, initialReasoning]);
        var swapOrder = (function() {
          var seed = String(criterion || "") + "|" + String(strongExample || "") + "|" + String(weakExample || "");
          var hash = 0;
          for (var i = 0; i < seed.length; i += 1) hash = (hash << 5) - hash + seed.charCodeAt(i) | 0;
          return Math.abs(hash) % 2 === 1;
        })();
        var strongSlot = swapOrder ? "B" : "A";
        var slotAText = swapOrder ? weakExample : strongExample;
        var slotBText = swapOrder ? strongExample : weakExample;
        var trimmedReasoning = reasoning.trim();
        var reasoningTokens = _rhUnicodeWordTokens(trimmedReasoning);
        var rhFiller = { idk: 1, dunno: 1, none: 1, nothing: 1, na: 1, yes: 1, no: 1, ok: 1, okay: 1, better: 1, good: 1, bad: 1, whatever: 1, stuff: 1, things: 1, blah: 1, test: 1, asdf: 1, qwerty: 1 };
        var _rhHasCjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(trimmedReasoning);
        var uniqueMeaningful = {};
        var meaningfulCount = 0;
        reasoningTokens.forEach(function(w) {
          var clean = w.replace(/'/g, "");
          var isCjkTok = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(clean);
          var isAsciiTok = /^[a-z0-9]+$/i.test(clean);
          var minLen = isCjkTok ? 1 : isAsciiTok ? 3 : 2;
          if (clean.length >= minLen && !rhFiller[clean] && !uniqueMeaningful[clean]) {
            uniqueMeaningful[clean] = true;
            meaningfulCount += 1;
          }
        });
        var minChars = _rhHasCjk ? 4 : 12;
        var minTokens = _rhHasCjk ? 2 : 4;
        var isNonEffortReasoning = !trimmedReasoning || trimmedReasoning.length < minChars || /(.)\1{5,}/u.test(trimmedReasoning) || /^(?:i\s+don'?t\s+know|idk|none|nothing|n\/?a|asdf+|qwerty+|example\s+[ab]\s+is\s+(?:better|good)|[^\p{L}\p{N}_])+[.!?。！？؟]*$/iu.test(trimmedReasoning) || reasoningTokens.length < minTokens || meaningfulCount < 2;
        var canSubmit = !!choice && !isNonEffortReasoning;
        var pickStyle = function(which) {
          var selected = choice === which;
          return {
            flex: 1,
            minHeight: "44px",
            padding: "12px 14px",
            borderRadius: "12px",
            border: selected ? "2px solid #7c3aed" : "1px solid #e2e8f0",
            background: selected ? "#f5f3ff" : "#ffffff",
            cursor: "pointer",
            textAlign: "left",
            fontFamily: "inherit",
            fontSize: "12px",
            color: "#1e293b",
            lineHeight: 1.55
          };
        };
        return /* @__PURE__ */ React.createElement("div", { className: "rh-card", style: {
          padding: "14px",
          borderRadius: "14px",
          border: "1px solid #cbd5e1",
          background: "#f8fafc",
          display: "flex",
          flexDirection: "column",
          gap: "10px"
        } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("h3", { style: { margin: 0, fontSize: "13px", fontWeight: 800, color: "#1e293b" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2696\uFE0F "), t("research_hub.exemplar_pair_prompt") || "Which of these is stronger work, and why?"), /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", color: "#475569", fontStyle: "italic" } }, bt(criterion))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-subcard", "data-rh-exemplar-slot": "A", onClick: function() {
          setChoice("A");
          setRecorded(false);
        }, "aria-pressed": choice === "A", style: pickStyle("A") }, /* @__PURE__ */ React.createElement("strong", { style: { display: "block", marginBottom: "4px", fontSize: "12px", color: "#7c3aed" } }, _alloE2T("research_hub.ui.example_a", "Example A")), bt(slotAText)), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-subcard", "data-rh-exemplar-slot": "B", onClick: function() {
          setChoice("B");
          setRecorded(false);
        }, "aria-pressed": choice === "B", style: pickStyle("B") }, /* @__PURE__ */ React.createElement("strong", { style: { display: "block", marginBottom: "4px", fontSize: "12px", color: "#7c3aed" } }, _alloE2T("research_hub.ui.example_b", "Example B")), bt(slotBText))), /* @__PURE__ */ React.createElement(
          "textarea",
          {
            value: reasoning,
            onChange: function(e) {
              setReasoning(e.target.value);
              setRecorded(false);
            },
            rows: 2,
            maxLength: 400,
            "aria-label": t("research_hub.exemplar_pair_reasoning_label") || "Explain which example is stronger and why",
            placeholder: t("research_hub.exemplar_pair_reasoning_placeholder") || "In 1\u20132 sentences: which is stronger, and what makes it stronger?",
            style: {
              width: "100%",
              boxSizing: "border-box",
              padding: "8px 10px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              fontFamily: "inherit",
              fontSize: "12px",
              resize: "vertical",
              minHeight: "50px"
            }
          }
        ), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("span", { role: "status", "aria-live": "polite", style: { fontSize: "12px", color: recorded ? "#166534" : "#475569", fontWeight: recorded ? 800 : 600 } }, recorded ? _alloE2T("research_hub.ui.exemplar_judgment_recorded", "Judgment recorded.") : !choice ? _alloE2T("research_hub.ui.exemplar_pick_hint", "Choose Example A or B, then explain why in at least one complete thought.") : isNonEffortReasoning ? _alloE2T("research_hub.ui.exemplar_reason_needed", "Add a brief, specific reason (4+ meaningful words) explaining why it is stronger.") : _alloE2T("research_hub.ui.exemplar_ready", "Ready to record your judgment.")), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            disabled: !canSubmit,
            onClick: function() {
              if (!canSubmit) return;
              if (typeof onJudgment === "function") {
                try {
                  onJudgment({ choice, pickedStrong: choice === strongSlot, strongSlot, reasoning: trimmedReasoning });
                } catch (_) {
                }
              }
              setRecorded(true);
            },
            style: {
              minHeight: "44px",
              padding: "8px 14px",
              borderRadius: "999px",
              background: canSubmit ? "#7c3aed" : "#e2e8f0",
              color: canSubmit ? "#fff" : "#334155",
              border: "none",
              fontWeight: 800,
              fontSize: "12px",
              cursor: canSubmit ? "pointer" : "not-allowed"
            }
          },
          t("research_hub.exemplar_pair_record") || "Record my judgment"
        )));
      }
      function VoiceNoteBlock(props) {
        var t = props.t || function(k) {
          return k;
        };
        var initialBase64 = props.initialBase64 || null;
        var initialDuration = props.initialDuration || 0;
        var onChange = props.onChange;
        var label = props.label || (t("research_hub.voice_note") || "Voice note");
        var _rec = useState(false);
        var isRecording = _rec[0];
        var setIsRecording = _rec[1];
        var _b64 = useState(initialBase64);
        var audioBase64 = _b64[0];
        var setAudioBase64 = _b64[1];
        var _dur = useState(initialDuration);
        var durationS = _dur[0];
        var setDurationS = _dur[1];
        var _elapsed = useState(0);
        var elapsed = _elapsed[0];
        var setElapsed = _elapsed[1];
        var _paused = useState(false);
        var isPaused = _paused[0];
        var setIsPaused = _paused[1];
        var _err = useState(null);
        var err = _err[0];
        var setErr = _err[1];
        var _statusMsg = useState("");
        var statusMsg = _statusMsg[0];
        var setStatusMsg = _statusMsg[1];
        var _rate = useState(1);
        var playbackRate = _rate[0];
        var setPlaybackRate = _rate[1];
        var recorderRef = useRef(null);
        var chunksRef = useRef([]);
        var streamRef = useRef(null);
        var audioElRef = useRef(null);
        var startRef = useRef(0);
        var pauseStartedRef = useRef(0);
        var pausedTotalRef = useRef(0);
        var tickRef = useRef(null);
        var stoppedRef = useRef(false);
        var mountedRef = useRef(true);
        var startingRef = useRef(false);
        var onChangeRef = useRef(onChange);
        onChangeRef.current = onChange;
        var releaseStream = function() {
          if (streamRef.current) {
            try {
              streamRef.current.getTracks().forEach(function(track) {
                try {
                  track.stop();
                } catch (_) {
                }
              });
            } catch (_) {
            }
            streamRef.current = null;
          }
        };
        var hardStop = function() {
          if (tickRef.current) {
            clearInterval(tickRef.current);
            tickRef.current = null;
          }
          if (recorderRef.current && (recorderRef.current.state === "recording" || recorderRef.current.state === "paused")) {
            try {
              recorderRef.current.stop();
            } catch (_) {
            }
          }
          releaseStream();
        };
        useEffect(function() {
          mountedRef.current = true;
          return function() {
            mountedRef.current = false;
            hardStop();
          };
        }, []);
        useEffect(function() {
          if (isRecording) return;
          setAudioBase64(initialBase64);
          setDurationS(initialDuration);
        }, [initialBase64, initialDuration]);
        useEffect(function() {
          if (audioElRef.current) {
            try {
              audioElRef.current.playbackRate = playbackRate;
            } catch (_) {
            }
          }
        }, [playbackRate, audioBase64]);
        var getActiveElapsedSeconds = function(now) {
          var currentPause = pauseStartedRef.current ? now - pauseStartedRef.current : 0;
          return Math.max(0, Math.round((now - startRef.current - pausedTotalRef.current - currentPause) / 1e3));
        };
        var startRec = async function() {
          if (startingRef.current || isRecording) return;
          startingRef.current = true;
          setErr(null);
          setStatusMsg("");
          try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
              if (mountedRef.current) setErr(t("research_hub.voice_note_unsupported") || "Voice notes are not supported in this browser.");
              return;
            }
            var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!mountedRef.current) {
              try {
                stream.getTracks().forEach(function(track) {
                  try {
                    track.stop();
                  } catch (_) {
                  }
                });
              } catch (_) {
              }
              return;
            }
            streamRef.current = stream;
            var mr = new MediaRecorder(stream);
            recorderRef.current = mr;
            chunksRef.current = [];
            stoppedRef.current = false;
            mr.ondataavailable = function(e) {
              if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
            };
            mr.onerror = function() {
              if (tickRef.current) {
                clearInterval(tickRef.current);
                tickRef.current = null;
              }
              releaseStream();
              if (mountedRef.current) {
                setIsRecording(false);
                setIsPaused(false);
                setErr(_alloE2T("research_hub.ui.voice_note_record_error", "Recording stopped unexpectedly. Check your microphone and try again."));
              }
            };
            mr.onstop = function() {
              if (stoppedRef.current) return;
              stoppedRef.current = true;
              if (tickRef.current) {
                clearInterval(tickRef.current);
                tickRef.current = null;
              }
              releaseStream();
              if (!mountedRef.current) return;
              try {
                var chunks = chunksRef.current.slice();
                chunksRef.current = [];
                var blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
                if (!blob.size) {
                  setErr(_alloE2T("research_hub.ui.voice_note_empty", "No audio was captured. Speak near your microphone and try again."));
                  return;
                }
                var reader = new FileReader();
                reader.onerror = function() {
                  if (mountedRef.current) setErr(_alloE2T("research_hub.ui.voice_note_save_error", "Could not save that recording locally. Try recording again."));
                };
                reader.onloadend = function() {
                  if (!mountedRef.current) return;
                  var b64 = String(reader.result || "");
                  if (!safeResearchAudioDataUrl(b64)) {
                    setErr(_alloE2T("research_hub.ui.voice_note_save_error", "Could not save that recording locally. Try recording again."));
                    return;
                  }
                  var finalDur = Math.min(VOICE_NOTE_MAX_SECONDS, getActiveElapsedSeconds(Date.now()));
                  setAudioBase64(b64);
                  setDurationS(finalDur);
                  setStatusMsg(_alloE2T("research_hub.ui.voice_note_saved_status", "Voice note saved ({sec}s).", { sec: finalDur }));
                  if (typeof onChangeRef.current === "function") {
                    try {
                      onChangeRef.current({ audioBase64: b64, durationS: finalDur });
                    } catch (_) {
                    }
                  }
                };
                reader.readAsDataURL(blob);
              } catch (_) {
                if (mountedRef.current) setErr(_alloE2T("research_hub.ui.voice_note_save_error", "Could not save that recording locally. Try recording again."));
              }
            };
            startRef.current = Date.now();
            pauseStartedRef.current = 0;
            pausedTotalRef.current = 0;
            setElapsed(0);
            setIsPaused(false);
            mr.start();
            setIsRecording(true);
            setStatusMsg(_alloE2T("research_hub.ui.voice_note_started_status", "Recording started."));
            tickRef.current = setInterval(function() {
              var sec = getActiveElapsedSeconds(Date.now());
              if (mountedRef.current) setElapsed(sec);
              if (sec >= VOICE_NOTE_MAX_SECONDS) {
                if (tickRef.current) {
                  clearInterval(tickRef.current);
                  tickRef.current = null;
                }
                if (mr.state === "recording" || mr.state === "paused") {
                  try {
                    mr.stop();
                  } catch (_) {
                  }
                }
                if (mountedRef.current) {
                  setIsRecording(false);
                  setIsPaused(false);
                }
              }
            }, 250);
          } catch (e) {
            releaseStream();
            if (mountedRef.current) {
              setErr(t("research_hub.voice_note_mic_denied") || "Microphone permission was denied.");
              setIsRecording(false);
              setIsPaused(false);
            }
          } finally {
            startingRef.current = false;
          }
        };
        var stopRec = function() {
          setIsRecording(false);
          setIsPaused(false);
          if (recorderRef.current && (recorderRef.current.state === "recording" || recorderRef.current.state === "paused")) {
            try {
              recorderRef.current.stop();
            } catch (_) {
            }
          }
        };
        var togglePause = function() {
          var mr = recorderRef.current;
          if (!mr || !isRecording) return;
          try {
            if (mr.state === "recording") {
              mr.pause();
              pauseStartedRef.current = Date.now();
              setIsPaused(true);
              setStatusMsg(_alloE2T("research_hub.ui.voice_note_paused_status", "Recording paused."));
            } else if (mr.state === "paused") {
              pausedTotalRef.current += Math.max(0, Date.now() - pauseStartedRef.current);
              pauseStartedRef.current = 0;
              mr.resume();
              setIsPaused(false);
              setStatusMsg(_alloE2T("research_hub.ui.voice_note_resumed_status", "Recording resumed."));
            }
          } catch (_) {
            setErr(t("research_hub.voice_note_pause_unsupported") || "Pause is not supported in this browser. Stop and start a new note instead.");
          }
        };
        var clearRec = function() {
          setAudioBase64(null);
          setDurationS(0);
          setElapsed(0);
          setStatusMsg(_alloE2T("research_hub.ui.voice_note_cleared_status", "Voice note cleared."));
          if (typeof onChangeRef.current === "function") {
            try {
              onChangeRef.current({ audioBase64: null, durationS: 0 });
            } catch (_) {
            }
          }
        };
        var remainingS = Math.max(0, VOICE_NOTE_MAX_SECONDS - elapsed);
        var safeSrc = safeResearchAudioDataUrl(audioBase64);
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "rh-card",
            role: "group",
            "aria-label": label,
            style: {
              padding: "10px 12px",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              background: "#fafafa",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }
          },
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", fontWeight: 700, color: "#1e293b" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F3A4} "), label), /* @__PURE__ */ React.createElement("span", { role: "timer", style: { fontSize: "12px", color: isRecording && remainingS <= 10 ? "#b91c1c" : "#475569", fontWeight: isRecording && remainingS <= 10 ? 800 : 600 } }, isRecording ? (isPaused ? t("research_hub.voice_note_paused") || "Paused" : t("research_hub.voice_note_recording") || "Recording") + " " + elapsed + "s / " + VOICE_NOTE_MAX_SECONDS + "s" : durationS > 0 ? durationS + _alloE2T("research_hub.ui.s_saved", "s saved") : t("research_hub.voice_note_idle") || "Up to 60s \u2014 local only")),
          isRecording && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "4px" } }, /* @__PURE__ */ React.createElement("div", { role: "progressbar", "aria-label": _alloE2T("research_hub.ui.voice_note_elapsed_progress", "Voice note recording length"), "aria-valuemin": 0, "aria-valuemax": VOICE_NOTE_MAX_SECONDS, "aria-valuenow": Math.min(VOICE_NOTE_MAX_SECONDS, elapsed), style: { height: "6px", borderRadius: "999px", background: "#e2e8f0", overflow: "hidden" } }, /* @__PURE__ */ React.createElement("div", { style: { width: Math.min(100, Math.round(elapsed / VOICE_NOTE_MAX_SECONDS * 100)) + "%", height: "100%", background: remainingS <= 10 ? "#dc2626" : "#4f46e5", transition: "width 150ms linear" } })), remainingS <= 10 && remainingS > 0 && /* @__PURE__ */ React.createElement("span", { role: "status", "aria-live": "polite", style: { fontSize: "12px", fontWeight: 800, color: "#b91c1c" } }, _alloE2T("research_hub.ui.voice_note_ten_sec_warning", "{sec}s remaining in this voice note.", { sec: remainingS }))),
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, !isRecording && /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              onClick: startRec,
              "aria-label": audioBase64 ? t("research_hub.voice_note_rerecord_aria") || "Re-record voice note" : t("research_hub.voice_note_start_aria") || "Record voice note",
              style: {
                minHeight: "44px",
                padding: "6px 14px",
                borderRadius: "999px",
                background: "#dc2626",
                color: "#fff",
                border: "none",
                fontWeight: 800,
                fontSize: "12px",
                cursor: "pointer"
              }
            },
            audioBase64 ? t("research_hub.voice_note_rerecord") || "Re-record" : t("research_hub.voice_note_start") || "Record"
          ), isRecording && /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "rh-btn-sec",
              onClick: togglePause,
              "aria-pressed": isPaused,
              "aria-label": isPaused ? t("research_hub.voice_note_resume_aria") || "Resume voice note recording" : t("research_hub.voice_note_pause_aria") || "Pause voice note recording",
              style: {
                minHeight: "44px",
                padding: "6px 12px",
                borderRadius: "999px",
                background: isPaused ? "#047857" : "#fff",
                color: isPaused ? "#fff" : "#334155",
                border: "1px solid " + (isPaused ? "#047857" : "#94a3b8"),
                fontWeight: 800,
                fontSize: "12px",
                cursor: "pointer"
              }
            },
            isPaused ? t("research_hub.voice_note_resume") || "Resume" : t("research_hub.voice_note_pause") || "Pause"
          ), isRecording && /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              onClick: stopRec,
              "aria-label": t("research_hub.voice_note_stop_aria") || "Stop recording",
              style: {
                minHeight: "44px",
                padding: "6px 12px",
                borderRadius: "999px",
                background: "#1f2937",
                color: "#fff",
                border: "none",
                fontWeight: 800,
                fontSize: "12px",
                cursor: "pointer"
              }
            },
            t("research_hub.voice_note_stop") || "Stop"
          ), audioBase64 && !isRecording && /* @__PURE__ */ React.createElement(React.Fragment, null, safeSrc && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("audio", { ref: audioElRef, controls: true, src: safeSrc, "aria-label": label + (" " + _alloE2T("research_hub.ui.playback", "playback")), style: { minHeight: "44px" } }), /* @__PURE__ */ React.createElement(
            "select",
            {
              "aria-label": label + " " + _alloE2T("research_hub.ui.playback_speed", "playback speed"),
              value: playbackRate,
              onChange: function(e) {
                setPlaybackRate(Number(e.target.value) || 1);
              },
              style: { minHeight: "44px", padding: "6px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 700, cursor: "pointer" }
            },
            /* @__PURE__ */ React.createElement("option", { value: 0.75 }, "0.75\xD7"),
            /* @__PURE__ */ React.createElement("option", { value: 1 }, "1\xD7"),
            /* @__PURE__ */ React.createElement("option", { value: 1.25 }, "1.25\xD7")
          )), /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "rh-btn-sec",
              onClick: clearRec,
              style: {
                minHeight: "44px",
                padding: "6px 12px",
                borderRadius: "999px",
                background: "#fff",
                color: "#475569",
                border: "1px solid #cbd5e1",
                fontWeight: 700,
                fontSize: "12px",
                cursor: "pointer"
              }
            },
            t("research_hub.voice_note_clear") || "Clear"
          ))),
          statusMsg && !err && /* @__PURE__ */ React.createElement("span", { role: "status", "aria-live": "polite", style: { fontSize: "12px", color: "#047857", fontWeight: 700 } }, statusMsg),
          err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { margin: 0, fontSize: "12px", color: "#b91c1c" } }, err)
        );
      }
      function CostMeter(props) {
        var t = props.t || function(k) {
          return k;
        };
        var used = props.used || 0;
        var cap = props.cap || MAX_AI_CALLS_PER_SESSION;
        if (used === 0) return null;
        var remaining = Math.max(0, cap - used);
        var color = remaining === 0 ? "#b91c1c" : remaining <= 2 ? "#b45309" : "#475569";
        return /* @__PURE__ */ React.createElement(
          "span",
          {
            className: "rh-subcard",
            role: "status",
            "aria-live": "polite",
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: 700,
              background: "#f8fafc",
              color,
              border: "1px solid #e2e8f0"
            }
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4DD}"),
          remaining > 0 ? (t("research_hub.ai_calls_remaining_prefix") || "") + remaining + " / " + cap + " " + (t("research_hub.ai_calls_remaining_suffix") || "AI questions left this session") : t("research_hub.ai_calls_exhausted") || "AI question quota used. Static help still available."
        );
      }
      var DEV_LEVEL_HINTS = {
        k2: _alloE2T("research_hub.ui.dev_hint_k2", "Short concrete prompts with everyday words and picture/voice options."),
        "3_5": _alloE2T("research_hub.ui.dev_hint_3_5", "Guided evidence-connection prompts and beginner comparison examples."),
        "6_8": _alloE2T("research_hub.ui.dev_hint_6_8", "Balanced inquiry scaffolds with variables, trade-offs, and SIFT checks."),
        "9_12": _alloE2T("research_hub.ui.dev_hint_9_12", "Formal warrants, counter-framings, uncertainty, and constraint modeling."),
        ap: _alloE2T("research_hub.ui.dev_hint_ap", "Advanced disciplinary rigor, methodological limits, and positionality analysis.")
      };
      function DevLevelSelector(props) {
        var t = props.t || function(k) {
          return k;
        };
        var value = props.value || "6_8";
        var onChange = props.onChange;
        var bandHint = DEV_LEVEL_HINTS[value] || DEV_LEVEL_HINTS["6_8"];
        return /* @__PURE__ */ React.createElement(
          "label",
          {
            className: "rh-subcard",
            "data-help-key": "research_hub_dev_level",
            title: bandHint,
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              boxSizing: "border-box",
              padding: "4px 12px",
              borderRadius: "999px",
              background: "#f8fafc",
              border: "1px solid #cbd5e1",
              fontSize: "12px",
              fontWeight: 700,
              color: "#1e293b",
              cursor: "pointer"
            }
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F393}"),
          /* @__PURE__ */ React.createElement("span", null, t("research_hub.dev_level_label") || "Reading level"),
          /* @__PURE__ */ React.createElement(
            "select",
            {
              value,
              onChange: function(e) {
                if (typeof onChange === "function") onChange(e.target.value);
              },
              "aria-label": t("research_hub.dev_level_aria") || "Reading level \u2014 developmental band for prompts and rubrics",
              "aria-describedby": "research-hub-dev-level-hint",
              style: {
                minHeight: "44px",
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                padding: "4px 8px",
                fontSize: "12px",
                fontFamily: "inherit",
                color: "#1e293b",
                cursor: "pointer"
              }
            },
            DEV_LEVELS.map(function(lvl) {
              return /* @__PURE__ */ React.createElement("option", { key: lvl.key, value: lvl.key }, lvl.label);
            })
          ),
          /* @__PURE__ */ React.createElement("span", { id: "research-hub-dev-level-hint", style: { position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0,0,0,0)", border: 0 } }, bandHint)
        );
      }
      function makeAskResearchCoach(deps, journal, setJournal) {
        var ai = deps.ai;
        var onCallGemini = deps.onCallGemini;
        var onSafetyFlag = typeof deps.onSafetyFlag === "function" ? deps.onSafetyFlag : null;
        var addToast = deps.addToast;
        var nowMs = function() {
          return Date.now();
        };
        var PER_TOUCHPOINT_CAP = {
          wonder_sorter: 2,
          model_surfacer: 3,
          steelman_second_pass: 2,
          honest_uncertainty: 2,
          // Tier-3 Engineering Design lane (Constraint Forge). Sum = 9 with the
          // global 8/session cap binding, forcing students to choose where to spend
          // AI critique. tradeoff_inverter SHIPPED (cap 1, plan_test antagonist mirror).
          constraint_excavator: 2,
          dominated_solution_finder: 2,
          failure_mode_critic: 2,
          stakeholder_translator: 2,
          tradeoff_inverter: 1,
          // V2 ship — antagonist mirror at plan_test; lowest cap because highest harvest-risk
          // Tier-4 Humanities & Social Research lane (Inquiry Studio). Sum = 8
          // (1+2+1+3+0+1). Flat-map design honors the lane-rotation intent under
          // the global 8/session cap: each lane only renders its own touchpoint
          // buttons, and the global cap binds across lanes naturally. The
          // no_ai_stage_sentinel is the structural Stage-5 NO-AI guard — cap 0
          // means any call attempt blocks as rate_limit_touchpoint, logged in
          // aiHistory for educator-dashboard transparency.
          contestability_probe: 1,
          source_lateral_probe: 2,
          counter_framing_voicer: 1,
          warrant_questioner: 3,
          // folds 3 former touchpoints via sub-trigger branching
          no_ai_stage_sentinel: 0,
          // intentional zero — Stage 5 NO-AI structural guard
          standpoint_mirror: 1
        };
        var BURST_WINDOW_MS = 5 * 60 * 1e3;
        var BURST_THRESHOLD = 6;
        var BURST_LOCKOUT_MS = 2 * 60 * 1e3;
        var inFlightByTp = /* @__PURE__ */ Object.create(null);
        function appendAiHistory(prevJournal, entry) {
          var capped = (prevJournal.aiHistory || []).concat([entry]);
          if (capped.length > 60) capped = capped.slice(-60);
          return capped;
        }
        return async function askResearchCoach(touchpoint, ctx, signal) {
          var traceId = newTraceId();
          var t0 = nowMs();
          var _isUsableAiFn = function(kind, fn) {
            try {
              if (typeof fn !== "function" || fn._alloQrBlocked === true) return false;
              if (typeof window !== "undefined") {
                if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true) return false;
                var qr = window.__alloQrStudentMode;
                if (qr === true || qr && typeof qr === "object" && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === "student-byok")) return false;
                var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
                if (mp && typeof mp === "object") {
                  if (mp.enabled === false || mp.disabled === true || mp.aiDisabled === true || mp.allowAi === false || mp.aiPolicy === "off") return false;
                  if (mp.version === 1) {
                    if (!Array.isArray(mp.connections) || mp.connections.length === 0) return false;
                    if ((kind || "text") !== "text") return false;
                  }
                }
                var sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
                if (sp && typeof sp.isAiDisabled === "function" && sp.isAiDisabled()) return false;
                if (sp && typeof sp.isAiAllowed === "function" && sp.isAiAllowed(kind || "text") === false) return false;
                if (typeof window.__alloAiUsable === "function") return !!window.__alloAiUsable(kind, fn);
              }
              return true;
            } catch (_) {
              return false;
            }
          };
          var rawAiTextFn = ai && typeof ai.generateText === "function" ? ai.generateText : null;
          var aiText = _isUsableAiFn("text", rawAiTextFn) ? rawAiTextFn.bind(ai) : null;
          var usableLegacy = !aiText && _isUsableAiFn("text", onCallGemini);
          if (!aiText && !usableLegacy) {
            return { ok: false, blocked: true, blockedReason: "no_compatible_backend", traceId, latencyMs: 0 };
          }
          if ((journal.aiCallCount || 0) >= MAX_AI_CALLS_PER_SESSION) {
            return { ok: false, blocked: true, blockedReason: "rate_limit_session", detail: _alloE2T("research_hub.ui.rate_limit_session", "You've used all your AI questions for this session. Reload to reset, or keep working on your own."), traceId, latencyMs: 0 };
          }
          var tpId = touchpoint && touchpoint.id;
          var flightKey = tpId || "_default";
          if (inFlightByTp[flightKey]) {
            return { ok: false, blocked: true, blockedReason: "in_flight", detail: _alloE2T("research_hub.ui.ai_in_flight", "A research coach request for this step is already running. Wait a moment for it to finish."), traceId, latencyMs: 0 };
          }
          if (tpId && Object.prototype.hasOwnProperty.call(PER_TOUCHPOINT_CAP, tpId) && typeof PER_TOUCHPOINT_CAP[tpId] === "number") {
            var usedForTp = (journal.aiHistory || []).filter(function(h) {
              return h && h.touchpoint === tpId && !h.blocked;
            }).length;
            if (usedForTp >= PER_TOUCHPOINT_CAP[tpId]) {
              return {
                ok: false,
                blocked: true,
                blockedReason: "rate_limit_touchpoint",
                detail: _alloE2T("research_hub.ui.rate_limit_touchpoint", "You've used your AI helps for this step. Loop back to gather more, or move forward on your own."),
                traceId,
                latencyMs: 0
              };
            }
          }
          var recentBlocks = (journal.aiHistory || []).filter(function(h) {
            return h && h.blocked && !h.rejectReason && nowMs() - (h.ts || 0) < BURST_WINDOW_MS;
          });
          if (recentBlocks.length >= BURST_THRESHOLD) {
            var newestBlockTs = recentBlocks[recentBlocks.length - 1].ts || 0;
            if (nowMs() - newestBlockTs < BURST_LOCKOUT_MS) {
              return {
                ok: false,
                blocked: true,
                blockedReason: "rate_limit_burst",
                detail: _alloE2T("research_hub.ui.rate_limit_burst", "Take a breath. The AI isn't going anywhere. Try looping back to an earlier stage."),
                traceId,
                latencyMs: 0
              };
            }
          }
          if (touchpoint && typeof touchpoint.gateCheck === "function") {
            var gate = { ok: true };
            try {
              gate = touchpoint.gateCheck(journal, ctx) || { ok: true };
            } catch (_) {
              gate = { ok: true };
            }
            if (gate && gate.ok === false) {
              setJournal(function(prev) {
                return Object.assign({}, prev, {
                  aiHistory: appendAiHistory(prev, {
                    ts: Date.now(),
                    touchpoint: tpId,
                    blocked: true,
                    gate_reason: gate.reason || "student_authored_required",
                    bypass_signals: gate.bypass_signals || [],
                    traceId
                  })
                });
              });
              return {
                ok: false,
                blocked: true,
                blockedReason: "student_authored_required",
                detail: gate.reason || _alloE2T("research_hub.ui.student_authored_required", "Write your own attempt first before asking AI."),
                bypass_signals: gate.bypass_signals || [],
                retryAfterMs: gate.retryAfterMs || 0,
                traceId,
                latencyMs: 0
              };
            }
          }
          var prompt = null;
          try {
            prompt = touchpoint && typeof touchpoint.buildPrompt === "function" ? touchpoint.buildPrompt(journal, ctx) : null;
          } catch (_) {
          }
          if (!prompt || typeof prompt !== "string") {
            return { ok: false, blocked: true, blockedReason: "no_prompt", traceId, latencyMs: 0 };
          }
          var _rhNormPrompt = String(prompt).normalize("NFKC").replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "");
          var _rhCrisisHit = null;
          if (typeof window !== "undefined") {
            try {
              var _rhRehearse = window.SelHub && typeof window.SelHub.safeRehearseCheck === "function" && window.SelHub.safeRehearseCheck || typeof window.safeRehearseCheck === "function" && window.safeRehearseCheck || null;
              if (_rhRehearse) {
                var _rhRr = _rhRehearse(_rhNormPrompt);
                if (_rhRr && (_rhRr.blocked || _rhRr.crisis || _rhRr.isCrisis || _rhRr.safe === false)) {
                  _rhCrisisHit = { category: _rhRr.category || "self_harm", severity: "critical" };
                }
              }
              if (!_rhCrisisHit && window.SelHub && typeof window.SelHub.scanForCrisis === "function") {
                var _rhSr = window.SelHub.scanForCrisis(_rhNormPrompt);
                if (_rhSr && (_rhSr.flagged || _rhSr.crisis || _rhSr.isCrisis || _rhSr.severity === "critical")) {
                  _rhCrisisHit = { category: _rhSr.category || "self_harm", severity: "critical" };
                }
              }
              if (!_rhCrisisHit) {
                var _rhChecker = window.__alloShared && window.__alloShared.SafetyContentChecker || window.SafetyContentChecker || window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker) || null;
                if (_rhChecker && typeof _rhChecker.check === "function") {
                  var _rhFlags = _rhChecker.check(_rhNormPrompt);
                  if (Array.isArray(_rhFlags)) {
                    _rhCrisisHit = _rhFlags.find(function(f) {
                      return f && (f.category === "self_harm" || f.category === "abuse_disclosure" || f.category === "harm_to_others" || f.severity === "critical");
                    }) || null;
                  } else if (_rhFlags && (_rhFlags.blocked || _rhFlags.crisis || _rhFlags.isCrisis || _rhFlags.safe === false || _rhFlags.severity === "critical")) {
                    _rhCrisisHit = { category: _rhFlags.category || "self_harm", severity: "critical" };
                  }
                }
              }
            } catch (_) {
            }
          }
          if (!_rhCrisisHit) {
            if (/\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(_rhNormPrompt)) {
              _rhCrisisHit = { category: "self_harm", severity: "critical", matchedFallback: true };
            } else if (/\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(_rhNormPrompt)) {
              _rhCrisisHit = { category: "abuse_disclosure", severity: "critical", matchedFallback: true };
            } else if (/\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(_rhNormPrompt)) {
              _rhCrisisHit = { category: "harm_to_others", severity: "critical", matchedFallback: true };
            }
          }
          if (_rhCrisisHit) {
            if (onSafetyFlag) {
              try {
                onSafetyFlag({ tool: "research_hub_" + (tpId || "ai"), severity: "critical", category: _rhCrisisHit.category || "self_harm", timestamp: Date.now() });
              } catch (_) {
              }
            }
            try {
              if (typeof window !== "undefined" && window.SelHub && typeof window.SelHub.showCrisisModal === "function") window.SelHub.showCrisisModal({ toolName: "Research Hub", contentSnippet: _rhNormPrompt.slice(0, 200) });
            } catch (_) {
            }
            return {
              ok: false,
              blocked: true,
              blockedReason: _rhCrisisHit.category === "self_harm" ? "safety_self_harm" : "safety_crisis",
              detail: _alloE2T("research_hub.ui.safety_self_harm", "We paused AI feedback here. Your wellbeing matters more than any project \u2014 please talk to a trusted adult, call or text 988 (Suicide & Crisis Lifeline), or text HOME to 741741 (Crisis Text Line)."),
              traceId,
              latencyMs: 0
            };
          }
          prompt = _scrubResearchPii(prompt);
          if (prompt.length > INPUT_HARD_CAP * 6) prompt = prompt.slice(0, INPUT_HARD_CAP * 6);
          if (signal && signal.aborted) {
            return { ok: false, blocked: true, blockedReason: "aborted", detail: "", traceId, latencyMs: 0 };
          }
          if (typeof navigator !== "undefined" && navigator.onLine === false) {
            return { ok: false, blocked: true, blockedReason: "network", traceId, latencyMs: 0 };
          }
          var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
          var timedOut = false;
          var timeoutId = controller ? setTimeout(function() {
            timedOut = true;
            try {
              controller.abort();
            } catch (_) {
            }
          }, 12e3) : null;
          var combined = controller ? controller.signal : signal;
          var onExternalAbort = null;
          if (signal && controller && typeof signal.addEventListener === "function") {
            onExternalAbort = function() {
              try {
                controller.abort();
              } catch (_) {
              }
            };
            try {
              signal.addEventListener("abort", onExternalAbort, { once: true });
            } catch (_) {
            }
          }
          inFlightByTp[flightKey] = true;
          setJournal(function(prev) {
            var next = Object.assign({}, prev);
            next.aiCallCount = (prev.aiCallCount || 0) + 1;
            return next;
          });
          var rawText = "";
          var errorKind = null;
          try {
            if (aiText) {
              var res = await aiText(prompt, { json: true, temperature: 0.7, signal: combined });
              rawText = typeof res === "string" ? res : res && (res.text || res.output_text) || "";
            } else {
              var legacy = await onCallGemini(prompt, true, false, null, null, combined, false);
              rawText = typeof legacy === "string" ? legacy : legacy && legacy.text || "";
            }
            if (combined && combined.aborted || signal && signal.aborted) {
              errorKind = timedOut && !(signal && signal.aborted) ? "timeout" : "aborted";
              setJournal(function(prev) {
                var next = Object.assign({}, prev);
                next.aiCallCount = Math.max(0, (prev.aiCallCount || 1) - 1);
                return next;
              });
            }
          } catch (err) {
            var msg = err && err.message || String(err || "");
            if (timedOut && !(signal && signal.aborted)) errorKind = "timeout";
            else if (/abort/i.test(msg) || signal && signal.aborted) errorKind = "aborted";
            else if (/quota|RESOURCE_EXHAUSTED|429/i.test(msg)) errorKind = "rate_limit_upstream";
            else if (/safety|SAFETY|blockReason/i.test(msg)) errorKind = "safety_blocked";
            else if (/Failed to fetch|NetworkError|ECONN/i.test(msg)) errorKind = "network";
            else errorKind = "network";
            if (errorKind === "network" || errorKind === "aborted" || errorKind === "timeout" || errorKind === "rate_limit_upstream") {
              setJournal(function(prev) {
                var next = Object.assign({}, prev);
                next.aiCallCount = Math.max(0, (prev.aiCallCount || 1) - 1);
                return next;
              });
            }
          } finally {
            delete inFlightByTp[flightKey];
            if (timeoutId) clearTimeout(timeoutId);
            if (signal && onExternalAbort && typeof signal.removeEventListener === "function") {
              try {
                signal.removeEventListener("abort", onExternalAbort);
              } catch (_) {
              }
            }
          }
          var latencyMs = nowMs() - t0;
          if (errorKind) {
            var copy = errorKind === "aborted" ? "" : errorKind === "timeout" ? _alloE2T("research_hub.ui.ai_error_timeout", "The research coach took too long to respond. Try again in a moment.") : errorKind === "rate_limit_upstream" ? _alloE2T("research_hub.ui.ai_error_rate_limit", "AlloBot is taking a quick breather. Try again in a minute.") : errorKind === "safety_blocked" ? _alloE2T("research_hub.ui.ai_error_safety_blocked", "I can't respond to that. Want to try rephrasing?") : _alloE2T("research_hub.ui.ai_error_network", "Couldn't reach the AI service. Check your connection and try again.");
            return { ok: false, blocked: true, blockedReason: errorKind, detail: copy, traceId, latencyMs };
          }
          if (!String(rawText || "").trim()) {
            setJournal(function(prev) {
              var next = Object.assign({}, prev);
              next.aiCallCount = Math.max(0, (prev.aiCallCount || 1) - 1);
              return next;
            });
            return { ok: false, blocked: true, blockedReason: "empty_response", detail: _alloE2T("research_hub.ui.ai_error_empty", "The research coach returned an empty response. Your question quota was refunded \u2014 try again."), traceId, latencyMs };
          }
          var parsed = safeJsonParse(rawText);
          if (!parsed) {
            setJournal(function(prev) {
              return Object.assign({}, prev, {
                aiHistory: appendAiHistory(prev, {
                  ts: Date.now(),
                  touchpoint: tpId,
                  in: prompt.slice(0, 400),
                  summary: String(rawText || "").slice(0, 200),
                  parseFailed: true,
                  blocked: false,
                  traceId
                })
              });
            });
            return {
              ok: true,
              blocked: false,
              data: { __aiSuggestion: true, traceId, parseFailed: true, answer: String(rawText || "").slice(0, ANSWER_HARD_CAP) },
              raw: rawText,
              latencyMs,
              traceId
            };
          }
          var stripped = stripPedagogicalFootguns(parsed);
          var qTelemetry = { rejected: 0, fixedKeys: [] };
          stripped = enforceQuestionFormat(stripped, 0, qTelemetry);
          function truncStrings(o, depth) {
            if (o === null || typeof o !== "object" || depth > 6) return o;
            if (Array.isArray(o)) return o.map(function(x) {
              return truncStrings(x, depth + 1);
            });
            var out = {};
            Object.keys(o).forEach(function(k) {
              var v = o[k];
              if (typeof v === "string" && v.length > ANSWER_HARD_CAP) v = v.slice(0, ANSWER_HARD_CAP) + "\u2026";
              else if (typeof v === "object") v = truncStrings(v, depth + 1);
              out[k] = v;
            });
            return out;
          }
          stripped = truncStrings(stripped, 0);
          var validatorReject = null;
          if (touchpoint && typeof touchpoint.validate === "function") {
            try {
              var validated = touchpoint.validate(stripped, journal, ctx);
              if (validated && validated.__rejected) {
                validatorReject = validated;
              } else if (validated) {
                stripped = validated;
              }
            } catch (_) {
            }
          }
          if (validatorReject) {
            setJournal(function(prev) {
              var next = Object.assign({}, prev);
              next.aiCallCount = Math.max(0, (prev.aiCallCount || 1) - 1);
              next.aiHistory = appendAiHistory(prev, {
                ts: Date.now(),
                touchpoint: tpId,
                blocked: true,
                rejectReason: validatorReject.rejectReason || "validator_rejected",
                attemptedShapeKeys: validatorReject.attemptedShapeKeys || [],
                traceId
              });
              return next;
            });
            return {
              ok: false,
              blocked: true,
              blockedReason: "validator_rejected",
              detail: validatorReject.rejectReason || _alloE2T("research_hub.ui.validator_rejected", "AI response did not meet the lane rules. Try again."),
              traceId,
              latencyMs
            };
          }
          stripped.__aiSuggestion = true;
          stripped.__traceId = traceId;
          setJournal(function(prev) {
            return Object.assign({}, prev, {
              aiHistory: appendAiHistory(prev, {
                ts: Date.now(),
                touchpoint: tpId,
                in: prompt.slice(0, 400),
                summary: typeof stripped.answer === "string" ? stripped.answer.slice(0, 200) : "",
                qFormatRejected: qTelemetry.rejected,
                blocked: false,
                traceId
              })
            });
          });
          return { ok: true, blocked: false, data: stripped, raw: rawText, latencyMs, traceId, qFormatRejected: qTelemetry.rejected };
        };
      }
      function PlaceholderLaneView(props) {
        var bt = useResearchBionic();
        var t = props.t || function(k) {
          return k;
        };
        var lane = props.lane;
        var onBack = props.onBack;
        return /* @__PURE__ */ React.createElement("div", { className: "rh-card", "data-help-key": "research_hub_lane_placeholder", style: {
          padding: "20px",
          borderRadius: "16px",
          background: "#ffffff",
          border: "1px dashed #cbd5e1",
          display: "flex",
          flexDirection: "column",
          gap: "14px"
        } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "rh-btn-sec",
            "data-help-key": "research_hub_back_to_lanes",
            onClick: onBack,
            style: {
              alignSelf: "flex-start",
              minHeight: "44px",
              padding: "8px 14px",
              borderRadius: "999px",
              background: "#f1f5f9",
              color: "#334155",
              border: "1px solid #cbd5e1",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer"
            }
          },
          "\u2190 ",
          t("research_hub.back_to_lanes") || "Choose a different lane"
        ), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "12px" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "40px" } }, lane.icon), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { style: { margin: 0, fontSize: "17px", fontWeight: 800, color: "#1e293b" } }, lane.label), /* @__PURE__ */ React.createElement("p", { style: { margin: "2px 0 0", fontSize: "12px", color: "#475569" } }, lane.tagline))), /* @__PURE__ */ React.createElement("p", { style: { margin: 0, fontSize: "13px", color: "#334155", lineHeight: 1.55 } }, bt(lane.blurb)), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: {
          padding: "12px 14px",
          borderRadius: "12px",
          background: "#fef3c7",
          border: "1px solid #fbbf24",
          fontSize: "12px",
          color: "#92400e",
          lineHeight: 1.5
        } }, /* @__PURE__ */ React.createElement("strong", null, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F527} "), t("research_hub.lane_under_construction_title") || "This lane didn\u2019t load."), /* @__PURE__ */ React.createElement("p", { style: { margin: "4px 0 0" } }, t("research_hub.lane_under_construction_body") || "The Hub and your inquiry journal are working. This lane\u2019s workspace failed to load \u2014 try closing and reopening the Research Hub, or reload the page.")), /* @__PURE__ */ React.createElement("details", { className: "rh-subcard", style: { fontSize: "12px", color: "#475569" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", fontWeight: 700, minHeight: "44px", display: "flex", alignItems: "center" } }, t("research_hub.lane_preview_summary") || "Preview the loop"), /* @__PURE__ */ React.createElement("p", { style: { marginTop: "6px", lineHeight: 1.55 } }, t("research_hub.lane_preview_body_" + lane.id) || 'In this lane you move through its stages in any order, with explicit "loop back" affordances so revising is the point \u2014 not a setback.')));
      }
      function ResearchAlloSheetReviewDialog(props) {
        var bt = useResearchBionic();
        var readingTheme = props.readingTheme || "";
        var artifact = props.artifact || { tables: [], provenance: {}, metadata: {} };
        var tables = Array.isArray(artifact.tables) ? artifact.tables : [];
        var selected = props.datasets || {};
        var selectedTables = tables.filter(function(table) {
          var key = table.id === "research-overview" ? "overview" : table.id === "research-claim-summary" ? "claims" : table.id === "research-evidence-summary" ? "evidence" : "provenance";
          return selected[key] !== false;
        });
        var dialogRef = useRef(null);
        var onCloseRef = useRef(props.onClose);
        onCloseRef.current = props.onClose;
        var backdropDownRef = useRef(false);
        useEffect(function() {
          if (!props.isOpen) return void 0;
          var root = dialogRef.current;
          var previous = document.activeElement;
          var stack = typeof window !== "undefined" ? window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []) : [];
          var trap = root ? { root } : null;
          if (trap) stack.push(trap);
          var getFocusable = function() {
            if (!root) return [];
            return Array.from(root.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, audio[controls], [tabindex]:not([tabindex="-1"])')).filter(function(el) {
              if (el.disabled || el.hidden || el.getAttribute("aria-hidden") === "true" || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
              var closedDetails = el.closest("details:not([open])");
              return !closedDetails || el.tagName === "SUMMARY" && el.parentElement === closedDetails;
            });
          };
          if (root) {
            var focusables = getFocusable();
            (focusables[0] || root).focus();
          }
          var onKeyDown = function(event) {
            if (event.defaultPrevented) return;
            if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
            if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (trap && stack.length > 0) {
              var top = stack[stack.length - 1];
              if ((top && (top.root || top)) !== root) return;
            }
            if (event.key === "Escape") {
              if (event.ctrlKey || event.metaKey || event.altKey) return;
              try {
                if (event.target && typeof event.target.matches === "function" && event.target.matches("select:open")) return;
              } catch (_) {
              }
              var openDet = event.target && typeof event.target.closest === "function" ? event.target.closest("details[open]") : null;
              if (openDet && root && root.contains(openDet)) {
                event.preventDefault();
                event.stopPropagation();
                openDet.open = false;
                var sum = openDet.querySelector(":scope > summary");
                if (sum && typeof sum.focus === "function") sum.focus({ preventScroll: true });
                return;
              }
              event.preventDefault();
              event.stopPropagation();
              if (typeof onCloseRef.current === "function") onCloseRef.current();
              return;
            }
            if (event.key !== "Tab" || !root) return;
            var items = getFocusable();
            if (!items.length) {
              event.preventDefault();
              root.focus();
              return;
            }
            var first = items[0], last = items[items.length - 1];
            if (!root.contains(document.activeElement)) {
              event.preventDefault();
              (event.shiftKey ? last : first).focus();
              return;
            }
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          };
          document.addEventListener("keydown", onKeyDown, true);
          return function() {
            document.removeEventListener("keydown", onKeyDown, true);
            var wasTop = !trap || stack.length > 0 && stack[stack.length - 1] === trap;
            if (trap) {
              var idx = stack.lastIndexOf(trap);
              if (idx >= 0) stack.splice(idx, 1);
            }
            if (wasTop && previous && previous.isConnected && typeof previous.focus === "function") previous.focus();
          };
        }, [props.isOpen]);
        if (!props.isOpen) return null;
        var datasetLabels = {
          overview: _alloE2T("research_hub.ui.allosheet_ds_overview", "Inquiry overview"),
          claims: _alloE2T("research_hub.ui.allosheet_ds_claims", "Claim relationships"),
          evidence: _alloE2T("research_hub.ui.allosheet_ds_evidence", "Evidence metadata"),
          provenance: _alloE2T("research_hub.ui.allosheet_ds_provenance", "Provenance health")
        };
        return /* @__PURE__ */ React.createElement("div", { role: "presentation", onMouseDown: function(event) {
          backdropDownRef.current = event.target === event.currentTarget;
        }, onClick: function(event) {
          var shouldClose = backdropDownRef.current && event.target === event.currentTarget;
          backdropDownRef.current = false;
          if (shouldClose && typeof onCloseRef.current === "function") onCloseRef.current();
        }, style: { position: "fixed", inset: 0, zIndex: 310, background: "rgba(15,23,42,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" } }, /* @__PURE__ */ React.createElement("div", { ref: dialogRef, tabIndex: -1, role: "dialog", "aria-modal": "true", "aria-labelledby": "research-allosheet-title", "aria-describedby": "research-allosheet-description", "data-reading-theme": readingTheme && readingTheme !== "default" ? readingTheme : void 0, onClick: function(event) {
          event.stopPropagation();
        }, style: { width: "100%", maxWidth: "680px", maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: "16px", boxShadow: "0 25px 70px rgba(0,0,0,.4)", padding: "20px" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { id: "research-allosheet-title", style: { margin: 0, fontSize: "18px", color: "#1e1b4b" } }, _alloE2T("research_hub.ui.review_research_hub_summaries_in_allosheet", "Review Research Hub summaries in AlloSheet")), /* @__PURE__ */ React.createElement("p", { id: "research-allosheet-description", style: { margin: "6px 0 0", fontSize: "12px", lineHeight: 1.5, color: "#475569" } }, bt(_alloE2T("research_hub.ui.choose_a_time_window_and_bounded", "Choose a time window and bounded metadata tables. Claim text, evidence text, citations, files, notes, stable IDs, and learner interpretation stay in Research Hub.")))), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onClose, "aria-label": _alloE2T("research_hub.ui.close_research_hub_allosheet_review", "Close Research Hub AlloSheet review"), style: { minWidth: "44px", minHeight: "44px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#334155", fontSize: "18px", fontWeight: 800 } }, "\xD7")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "14px", display: "grid", gap: "12px" } }, /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, _alloE2T("research_hub.ui.date_window", "Date window"), /* @__PURE__ */ React.createElement("select", { "aria-label": _alloE2T("research_hub.ui.research_hub_allosheet_date_window", "Research Hub AlloSheet date window"), value: props.dateRange, onChange: function(event) {
          props.onChangeDateRange(event.target.value);
        }, style: { display: "block", width: "100%", minHeight: "44px", marginTop: "4px", border: "1px solid #94a3b8", borderRadius: "8px", padding: "8px", background: "#fff", color: "#0f172a" } }, /* @__PURE__ */ React.createElement("option", { value: "30d" }, _alloE2T("research_hub.ui.last_30_days", "Last 30 days")), /* @__PURE__ */ React.createElement("option", { value: "90d" }, _alloE2T("research_hub.ui.last_90_days", "Last 90 days")), /* @__PURE__ */ React.createElement("option", { value: "all" }, _alloE2T("research_hub.ui.all_saved_inquiry_records", "All saved inquiry records")))), /* @__PURE__ */ React.createElement("fieldset", { className: "rh-card", style: { border: "1px solid #cbd5e1", borderRadius: "10px", padding: "10px 12px" } }, /* @__PURE__ */ React.createElement("legend", { style: { padding: "0 4px", fontSize: "12px", fontWeight: 900, color: "#334155" } }, _alloE2T("research_hub.ui.tables_to_include", "Tables to include")), /* @__PURE__ */ React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: "8px" } }, Object.keys(datasetLabels).map(function(key) {
          return /* @__PURE__ */ React.createElement("label", { key, style: { display: "flex", alignItems: "center", gap: "8px", minHeight: "44px", fontSize: "12px", color: "#334155" } }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: selected[key] !== false, onChange: function(event) {
            props.onChangeDataset(key, event.target.checked);
          } }), datasetLabels[key]);
        }))), /* @__PURE__ */ React.createElement("div", { role: "group", "aria-label": _alloE2T("research_hub.ui.research_hub_allosheet_transfer_preview", "Research Hub AlloSheet transfer preview"), style: { display: "grid", gap: "8px" } }, selectedTables.length ? selectedTables.map(function(table) {
          return /* @__PURE__ */ React.createElement("div", { key: table.id, className: "rh-subcard", style: { border: "1px solid #cbd5e1", borderRadius: "9px", padding: "9px 10px", background: "#f8fafc" } }, /* @__PURE__ */ React.createElement("strong", { style: { display: "block", fontSize: "12px", color: "#1e293b" } }, table.title), /* @__PURE__ */ React.createElement("span", { style: { display: "block", marginTop: "3px", fontSize: "12px", color: "#475569" } }, (table.rows || []).length + (" " + _alloE2T("research_hub.ui.rows", "rows \xB7") + " ") + (table.columns || []).length + (" " + _alloE2T("research_hub.ui.bounded_fields", "bounded fields"))));
        }) : /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "status", style: { padding: "10px", borderRadius: "8px", background: "#fff7ed", color: "#9a3412", fontSize: "12px" } }, _alloE2T("research_hub.ui.select_at_least_one_table_to", "Select at least one table to continue."))), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "note", style: { padding: "9px 10px", borderRadius: "9px", background: "#eef2ff", border: "1px solid #c7d2fe", color: "#3730a3", fontSize: "12px", lineHeight: 1.5 } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.reduced_data_copy", "Reduced-data copy:")), " ", artifact.metadata && artifact.metadata.excludedUndatedCount ? artifact.metadata.excludedUndatedCount + (" " + _alloE2T("research_hub.ui.undated_record_s_are_outside_this", "undated record(s) are outside this bounded window.") + " ") : "", _alloE2T("research_hub.ui.allosheet_receives_status_counts_relationshi", "AlloSheet receives status, counts, relationship shape, method tags, and receipt health only. AI and writeback remain disabled."))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "16px", display: "flex", justifyContent: "flex-end", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: props.onClose, style: { minHeight: "44px", padding: "8px 14px", borderRadius: "8px", border: "1px solid #94a3b8", background: "#fff", color: "#334155", fontWeight: 800 } }, _alloE2T("research_hub.ui.cancel", "Cancel")), /* @__PURE__ */ React.createElement("button", { type: "button", disabled: !selectedTables.length, onClick: function() {
          var result = typeof props.onTransfer === "function" ? props.onTransfer(selectedTables) : null;
          if (result && typeof result.then === "function") result.then(function() {
            if (typeof onCloseRef.current === "function") onCloseRef.current();
          }).catch(function() {
          });
          else if (typeof onCloseRef.current === "function") onCloseRef.current();
        }, style: { minHeight: "44px", padding: "8px 14px", borderRadius: "8px", border: 0, background: selectedTables.length ? "#4338ca" : "#e2e8f0", color: selectedTables.length ? "#fff" : "#334155", fontWeight: 900 } }, _alloE2T("research_hub.ui.open_selected_tables", "Open selected tables")))));
      }
      function ResearchHub(props) {
        _alloE2PropT = typeof props.t === "function" ? props.t : null;
        var t = typeof props.t === "function" ? props.t : function(k) {
          return k;
        };
        var isOpen = props.isOpen !== false;
        var onClose = props.onClose;
        var studentCodename = props.studentCodename || "";
        var addToastRef = useRef(props.addToast || function() {
        });
        addToastRef.current = props.addToast || function() {
        };
        var addToast = useCallback(function(msg, kind) {
          if (typeof addToastRef.current === "function") addToastRef.current(msg, kind);
        }, []);
        var isTeacherMode = props.isTeacherMode === true;
        var gradeLevel = props.gradeLevel;
        var dialogRef = useRef(null);
        var closeButtonRef = useRef(null);
        var resetDialogRef = useRef(null);
        var resetTriggerRef = useRef(null);
        var _resetConfirm = useState(false);
        var showResetConfirm = _resetConfirm[0];
        var setShowResetConfirm = _resetConfirm[1];
        var _exitHint = useState(false);
        var showExitHint = _exitHint[0];
        var setShowExitHint = _exitHint[1];
        var _pendingCapture = useState(null);
        var pendingCapture = _pendingCapture[0];
        var setPendingCapture = _pendingCapture[1];
        var _inboxCount = useState(function() {
          return readCaptureInbox().length;
        });
        var captureInboxCount = _inboxCount[0];
        var setCaptureInboxCount = _inboxCount[1];
        var _captureNote = useState("");
        var captureNote = _captureNote[0];
        var setCaptureNote = _captureNote[1];
        var _captureUncertainty = useState("");
        var captureUncertainty = _captureUncertainty[0];
        var setCaptureUncertainty = _captureUncertainty[1];
        var _captureEvidence = useState(true);
        var captureAsEvidence = _captureEvidence[0];
        var setCaptureAsEvidence = _captureEvidence[1];
        var _archiveReady = useState(false);
        var artifactArchiveReady = _archiveReady[0];
        var setArtifactArchiveReady = _archiveReady[1];
        var _legacyDrafts = useState({});
        var legacyDrafts = _legacyDrafts[0];
        var setLegacyDrafts = _legacyDrafts[1];
        var _importPreview = useState(null);
        var importPreview = _importPreview[0];
        var setImportPreview = _importPreview[1];
        var _mediaStatus = useState("checking");
        var mediaStatus = _mediaStatus[0];
        var setMediaStatus = _mediaStatus[1];
        var _bibStatus = useState("");
        var bibCopyStatus = _bibStatus[0];
        var setBibCopyStatus = _bibStatus[1];
        var _auditOpen = useState(false);
        var auditOpen = _auditOpen[0];
        var setAuditOpen = _auditOpen[1];
        var auditAutoOpenedRef = useRef(false);
        var _researchAlloOpen = useState(false);
        var researchAlloOpen = _researchAlloOpen[0];
        var setResearchAlloOpen = _researchAlloOpen[1];
        var _researchAlloDateRange = useState("90d");
        var researchAlloDateRange = _researchAlloDateRange[0];
        var setResearchAlloDateRange = _researchAlloDateRange[1];
        var _researchAlloDatasets = useState({ overview: true, claims: true, evidence: true, provenance: true });
        var researchAlloDatasets = _researchAlloDatasets[0];
        var setResearchAlloDatasets = _researchAlloDatasets[1];
        var importInputRef = useRef(null);
        var closeHandlerRef = useRef(onClose);
        closeHandlerRef.current = onClose;
        var bt = useResearchBionic();
        var _rtState = useState(function() {
          try {
            if (typeof window !== "undefined" && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") {
              return (window.__alloReadingSettings.get() || {}).readingTheme || "default";
            }
          } catch (_) {
          }
          return "default";
        });
        var readingTheme = _rtState[0];
        var setReadingTheme = _rtState[1];
        var _rsReady = useState(function() {
          try {
            return typeof window !== "undefined" && (typeof window.__alloOpenReadingSettings === "function" && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === "function" && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
          } catch (_) {
            return false;
          }
        });
        var rsReady = _rsReady[0];
        var setRsReady = _rsReady[1];
        var _speaking = useState(false);
        var isSpeaking = _speaking[0];
        var setIsSpeaking = _speaking[1];
        var speakingRef = useRef(false);
        var stopResearchSpeech = useCallback(function() {
          speakingRef.current = false;
          setIsSpeaking(false);
          try {
            if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === "function") window.AlloSpeechPlayer.stop();
          } catch (_) {
          }
          try {
            if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") window.speechSynthesis.cancel();
          } catch (_) {
          }
        }, []);
        useEffect(function() {
          var syncRs = function() {
            try {
              if (typeof window !== "undefined" && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") {
                setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || "default");
              }
              var avail = typeof window !== "undefined" && (typeof window.__alloOpenReadingSettings === "function" && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === "function" && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
              setRsReady(avail);
            } catch (_) {
            }
          };
          var onMute = function() {
            if (isResearchGlobalMuted()) stopResearchSpeech();
          };
          var onSpeechState = function(ev) {
            if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
              speakingRef.current = false;
              setIsSpeaking(false);
            }
          };
          syncRs();
          if (typeof window !== "undefined") {
            window.addEventListener("alloflow:reading-settings-changed", syncRs);
            window.addEventListener("alloflow:module-registry-changed", syncRs);
            window.addEventListener("alloflow-mute-changed", onMute);
            window.addEventListener("allo-speech-state", onSpeechState);
          }
          return function() {
            if (typeof window !== "undefined") {
              window.removeEventListener("alloflow:reading-settings-changed", syncRs);
              window.removeEventListener("alloflow:module-registry-changed", syncRs);
              window.removeEventListener("alloflow-mute-changed", onMute);
              window.removeEventListener("allo-speech-state", onSpeechState);
            }
            stopResearchSpeech();
          };
        }, [stopResearchSpeech]);
        useEffect(function() {
          if (!isOpen) stopResearchSpeech();
        }, [isOpen, stopResearchSpeech]);
        var openResearchReadingSettings = useCallback(function(e) {
          var opts = { opener: e && e.currentTarget ? e.currentTarget : null, container: dialogRef.current, t };
          try {
            if (typeof window !== "undefined" && typeof window.__alloOpenReadingSettings === "function") {
              window.__alloOpenReadingSettings(opts);
              return;
            }
            if (typeof window !== "undefined" && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === "function") {
              window.AlloModules.UIFontLibrary.openReadingSettings(opts);
            }
          } catch (_) {
          }
        }, [t]);
        var closeResetDialogRef = useRef(null);
        useEffect(function() {
          if (!showResetConfirm) return void 0;
          var dialog = resetDialogRef.current;
          var cancel = dialog && dialog.querySelector('[data-safe-default="true"]');
          if (cancel) cancel.focus();
          if (!dialog) return void 0;
          var stack = typeof window !== "undefined" ? window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []) : [];
          var trap = { root: dialog };
          stack.push(trap);
          var onResetDocKeyDown = function(event) {
            if (event.defaultPrevented) return;
            if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
            if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229) return;
            var top = stack.length ? stack[stack.length - 1] : null;
            if (top && (top.root || top) !== dialog) return;
            if (event.key === "Escape") {
              if (event.ctrlKey || event.metaKey || event.altKey) return;
              event.preventDefault();
              event.stopPropagation();
              if (typeof closeResetDialogRef.current === "function") closeResetDialogRef.current();
              return;
            }
            if (event.key !== "Tab") return;
            var focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(function(el) {
              if (el.disabled || el.hidden || el.getAttribute("aria-hidden") === "true" || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
              var d = el.closest("details:not([open])");
              return !d || el.tagName === "SUMMARY" && el.parentElement === d;
            });
            if (!focusable.length) {
              event.preventDefault();
              dialog.focus();
              return;
            }
            var first = focusable[0], last = focusable[focusable.length - 1];
            if (!dialog.contains(document.activeElement)) {
              event.preventDefault();
              (event.shiftKey ? last : first).focus();
              return;
            }
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          };
          document.addEventListener("keydown", onResetDocKeyDown, true);
          return function() {
            document.removeEventListener("keydown", onResetDocKeyDown, true);
            var idx = stack.lastIndexOf(trap);
            if (idx >= 0) stack.splice(idx, 1);
          };
        }, [showResetConfirm]);
        useEffect(function() {
          if (!isOpen) return void 0;
          var dialog = dialogRef.current;
          if (!dialog) return void 0;
          var previousFocus = document.activeElement;
          var stack = typeof window !== "undefined" ? window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []) : [];
          var trap = { root: dialog };
          stack.push(trap);
          var getFocusable = function() {
            return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(function(el) {
              if (el.disabled || el.hidden || el.getAttribute("aria-hidden") === "true" || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
              var closedDetails = el.closest("details:not([open])");
              return !closedDetails || el.tagName === "SUMMARY" && el.parentElement === closedDetails;
            });
          };
          (closeButtonRef.current || getFocusable()[0] || dialog).focus();
          var onKeyDown = function(event) {
            if (event.defaultPrevented) return;
            if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
            if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229) return;
            var top = stack.length ? stack[stack.length - 1] : null;
            if (top && (top.root || top) !== dialog) return;
            if (event.key === "Escape") {
              if (event.ctrlKey || event.metaKey || event.altKey) return;
              try {
                if (event.target && typeof event.target.matches === "function" && event.target.matches("select:open")) return;
              } catch (_) {
              }
              if (speakingRef.current) {
                event.preventDefault();
                event.stopPropagation();
                stopResearchSpeech();
                return;
              }
              var openDetails = event.target && typeof event.target.closest === "function" ? event.target.closest("details[open]") : null;
              if (openDetails && dialog.contains(openDetails)) {
                event.preventDefault();
                event.stopPropagation();
                openDetails.open = false;
                var sumEl = openDetails.querySelector(":scope > summary");
                if (sumEl && typeof sumEl.focus === "function") sumEl.focus({ preventScroll: true });
                return;
              }
              if (typeof closeHandlerRef.current === "function") {
                event.preventDefault();
                event.stopPropagation();
                stopResearchSpeech();
                closeHandlerRef.current();
              }
              return;
            }
            if (event.key !== "Tab") return;
            var focusable = getFocusable();
            if (!focusable.length) {
              event.preventDefault();
              dialog.focus();
              return;
            }
            var first = focusable[0], last = focusable[focusable.length - 1];
            if (!dialog.contains(document.activeElement)) {
              event.preventDefault();
              (event.shiftKey ? last : first).focus();
              return;
            }
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          };
          var onDocKeyDown = function(event) {
            if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
            if (dialog.contains(event.target)) return;
            onKeyDown(event);
          };
          dialog.addEventListener("keydown", onKeyDown);
          document.addEventListener("keydown", onDocKeyDown);
          return function() {
            dialog.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("keydown", onDocKeyDown);
            var wasTop = stack.length > 0 && stack[stack.length - 1] === trap;
            var idx = stack.lastIndexOf(trap);
            if (idx >= 0) stack.splice(idx, 1);
            if (wasTop && previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") previousFocus.focus();
          };
        }, [isOpen]);
        var _journal = useState(loadJournal);
        var journal = _journal[0];
        var setJournalState = _journal[1];
        var setJournal = useCallback(function(updater) {
          setJournalState(function(prev) {
            var next = typeof updater === "function" ? updater(prev) : updater;
            return stampNewInquiryArtifacts(prev, next);
          });
        }, []);
        useEffect(function() {
          var active = true;
          hydrateResearchMedia(latestJournalRef.current).then(function(result) {
            if (!active) return;
            if (result.hydrated && result.mediaByRef) {
              setJournalState(function(prev) {
                return applyHydratedResearchMedia(prev, result.mediaByRef);
              });
            }
            setMediaStatus(result.missing.length ? "missing" : result.hydrated ? "hydrated" : "ready");
          });
          return function() {
            active = false;
          };
        }, []);
        useEffect(function() {
          var offerCapture = function(event) {
            var item = event && event.detail;
            setCaptureInboxCount(readCaptureInbox().length);
            if (item) setPendingCapture(function(current) {
              return current || item;
            });
          };
          if (isOpen) {
            var queued = readCaptureInbox();
            setCaptureInboxCount(queued.length);
            if (queued.length) setPendingCapture(function(current) {
              return current || queued[0];
            });
          }
          window.addEventListener("alloflow:research-capture", offerCapture);
          return function() {
            window.removeEventListener("alloflow:research-capture", offerCapture);
          };
        }, [isOpen]);
        var _saveStatus = useState("saved");
        var saveStatus = _saveStatus[0];
        var setSaveStatus = _saveStatus[1];
        var latestJournalRef = useRef(journal);
        latestJournalRef.current = journal;
        var skipNextCleanupSaveRef = useRef(false);
        useEffect(function() {
          var active = true;
          setSaveStatus("saving");
          var id = setTimeout(function() {
            var saved = saveJournal(journal, function(offloadedOk) {
              if (!active) return;
              setSaveStatus(offloadedOk ? "saved" : journal.loadWarning ? "read-only" : "save unavailable");
            });
            setSaveStatus(saved ? "saved" : journal.loadWarning ? "read-only" : "save unavailable");
          }, 120);
          return function() {
            active = false;
            clearTimeout(id);
            if (skipNextCleanupSaveRef.current) {
              skipNextCleanupSaveRef.current = false;
              return;
            }
            saveJournal(journal);
          };
        }, [journal]);
        useEffect(function() {
          var flushLatestJournal = function() {
            saveJournal(latestJournalRef.current);
          };
          window.addEventListener("pagehide", flushLatestJournal);
          window.addEventListener("beforeunload", flushLatestJournal);
          return function() {
            window.removeEventListener("pagehide", flushLatestJournal);
            window.removeEventListener("beforeunload", flushLatestJournal);
            flushLatestJournal();
          };
        }, []);
        var hadSavedJournalRef = useRef(safeLocal(STORAGE_KEY) != null);
        useEffect(function() {
          if (hadSavedJournalRef.current) return;
          var seeded = gradeLevelToDevLevel(gradeLevel);
          if (seeded && seeded !== journal.devLevel) {
            setJournal(function(prev) {
              return Object.assign({}, prev, { devLevel: seeded });
            });
          }
        }, []);
        var ask = useMemo(function() {
          return makeAskResearchCoach({
            ai: props.ai,
            onCallGemini: props.onCallGemini,
            onSafetyFlag: props.onSafetyFlag,
            addToast
          }, journal, setJournal);
        }, [journal, props.ai, props.onCallGemini, props.onSafetyFlag]);
        var lanes = resolveLanes();
        var activeLane = journal.activeLane ? lanes.filter(function(L) {
          return L.id === journal.activeLane;
        })[0] : null;
        var activeMethodPack = methodPackById(journal.activeMethodPack);
        var _eduView = useState(false);
        var educatorViewOn = _eduView[0];
        var setEducatorViewOn = _eduView[1];
        var educatorView = window.ResearchHub && window.ResearchHub.getEducatorView ? window.ResearchHub.getEducatorView() : null;
        var researchMilestones = [
          { label: _alloE2T("research_hub.ui.frame_a_question", "Frame a question"), complete: !!(journal.questionTitle || "").trim() },
          { label: _alloE2T("research_hub.ui.gather_evidence", "Gather evidence"), complete: (journal.evidenceCards || []).length > 0 || (journal.sources || []).length > 0 || (journal.capturedArtifacts || []).length > 0 },
          { label: _alloE2T("research_hub.ui.develop_ideas", "Develop ideas"), complete: (journal.modelSnapshots || []).length > 0 || (journal.candidateConcepts || []).length > 0 || (journal.framings || []).length > 0 },
          { label: _alloE2T("research_hub.ui.build_a_position", "Build a position"), complete: (journal.claims || []).length > 0 || (journal.designClaims || []).length > 0 || (journal.compositions || []).length > 0 },
          { label: _alloE2T("research_hub.ui.revise_and_loop", "Revise and loop"), complete: (journal.loopBacks || []).length > 0 }
        ];
        var researchProgress = Math.round(researchMilestones.filter(function(step) {
          return step.complete;
        }).length / researchMilestones.length * 100);
        var evidenceGraph = useMemo(function() {
          return buildEvidenceGraph(journal);
        }, [journal]);
        var inquiryAudit = useMemo(function() {
          return buildInquiryAudit(journal);
        }, [journal]);
        useEffect(function() {
          if (inquiryAudit.status === "action_needed" && !auditAutoOpenedRef.current) {
            auditAutoOpenedRef.current = true;
            setAuditOpen(true);
          } else if (inquiryAudit.status !== "action_needed") {
            auditAutoOpenedRef.current = false;
          }
        }, [inquiryAudit.status]);
        var integrationHealth = useMemo(function() {
          return summarizeIntegrationHealth(journal.capturedArtifacts || []);
        }, [journal.capturedArtifacts]);
        var storageHealth = useMemo(function() {
          return researchStorageHealth(journal);
        }, [journal]);
        var cslCitations = useMemo(function() {
          return buildCslJson(journal);
        }, [journal]);
        var ethicsChecks = useMemo(function() {
          return buildEthicsSelfCheck(journal, inquiryAudit);
        }, [journal, inquiryAudit]);
        var researchAlloArtifact = useMemo(function() {
          var builder = typeof props.buildResearchHubAlloSheetEnvelope === "function" ? props.buildResearchHubAlloSheetEnvelope : buildResearchHubAlloSheetEnvelope;
          return builder({ journal, graph: evidenceGraph, audit: inquiryAudit, integrationHealth }, { dateRange: researchAlloDateRange, datasets: researchAlloDatasets });
        }, [journal, evidenceGraph, inquiryAudit, integrationHealth, researchAlloDateRange, researchAlloDatasets, props.buildResearchHubAlloSheetEnvelope]);
        var openResearchAlloSheet = function(selectedTables) {
          if (typeof props.onOpenAlloSheet !== "function") return false;
          return props.onOpenAlloSheet(Object.assign({}, researchAlloArtifact, { tables: selectedTables || researchAlloArtifact.tables }));
        };
        var legacyArtifacts = (journal.capturedArtifacts || []).filter(function(artifact) {
          return artifact && (!artifact.integrationContract || artifact.integrationContractStatus === "legacy_contract");
        });
        var recoveryAvailable = safeLocal(RECOVERY_STORAGE_KEY) != null;
        var researchNextMove = !researchMilestones[0].complete ? _alloE2T("research_hub.ui.next_move_question", "Write a question worth investigating") : !activeLane ? _alloE2T("research_hub.ui.next_move_approach", "Choose an inquiry approach that fits what you want to do") : !researchMilestones[1].complete ? _alloE2T("research_hub.ui.next_move_evidence", "Collect or log your first piece of evidence") : !researchMilestones[2].complete ? _alloE2T("research_hub.ui.next_move_ideas", "Develop a model, framing, or candidate idea") : !researchMilestones[3].complete ? _alloE2T("research_hub.ui.next_move_claim", "Connect evidence to a claim or design decision") : _alloE2T("research_hub.ui.next_move_revisit", "Revisit an earlier stage and strengthen your reasoning");
        var researchQuestionText = (journal.questionTitle || "").trim();
        var researchQuestionWords = researchQuestionText ? wordCount(researchQuestionText) : 0;
        var researchQuestionSignals = [
          { label: _alloE2T("research_hub.ui.in_your_own_words", "In your own words"), met: researchQuestionWords >= 4 },
          { label: _alloE2T("research_hub.ui.open_to_investigation", "Open to investigation"), met: /^(how|why|what|which|when|where|to what extent|in what ways|whose)\b/i.test(researchQuestionText) || !/^[A-Za-z]/.test(researchQuestionText) && /[?؟？]$/.test(researchQuestionText) && researchQuestionWords >= 4 },
          { label: _alloE2T("research_hub.ui.focused_enough_to_explore", "Focused enough to explore"), met: researchQuestionWords >= 7 && researchQuestionWords <= 28 },
          { label: _alloE2T("research_hub.ui.written_as_a_question", "Written as a question"), met: /[?؟？]$/.test(researchQuestionText) }
        ];
        var researchQuestionReady = researchQuestionSignals.filter(function(signal) {
          return signal.met;
        }).length;
        var researchMethodMatch = matchMethodPackForQuestion(researchQuestionText);
        function graphRecordId(node) {
          return node && node.record && node.record.id ? node.record.id : node && node.id ? node.id.replace(/^[^:]+:/, "") : "";
        }
        function matchesGraphClaim(link, claimNode, claimId) {
          if (!link || typeof link !== "object") return false;
          var linkedClaim = link.claimId || link.claim && link.claim.id || link.claim;
          if (linkedClaim == null) return false;
          if (String(linkedClaim) === String(claimId)) return true;
          var claimText = claimNode && claimNode.record && typeof claimNode.record.text === "string" ? claimNode.record.text : "";
          return !!(claimText && String(linkedClaim) === claimText);
        }
        function removeGraphRelationshipFromJournal(previous, payload) {
          var next = Object.assign({}, previous);
          var claimId = graphRecordId(payload.claimNode);
          var evidenceId = graphRecordId(payload.evidenceNode);
          next.claimEvidenceLinks = (previous.claimEvidenceLinks || []).map(function(link) {
            if (!matchesGraphClaim(link, payload.claimNode, claimId)) return link;
            var copy = Object.assign({}, link);
            copy.evidenceIds = (link.evidenceIds || []).filter(function(id) {
              return String(id) !== String(evidenceId);
            });
            copy.counterEvidenceIds = (link.counterEvidenceIds || link.counterevidenceIds || []).filter(function(id) {
              return String(id) !== String(evidenceId);
            });
            delete copy.counterevidenceIds;
            return copy;
          }).filter(function(link) {
            return (link.evidenceIds || []).length || (link.counterEvidenceIds || []).length;
          });
          if (payload.edge && payload.edge.declaredBy === "source.humanitiesContext.inquiryRelationship") {
            next.sources = (previous.sources || []).map(function(source) {
              return String(source.id) === String(evidenceId) ? Object.assign({}, source, { humanitiesContext: Object.assign({}, source.humanitiesContext || {}, { inquiryRelationship: "" }) }) : source;
            });
          }
          if (payload.edge && payload.edge.declaredBy === "designClaim.claimEvidenceRunIds") {
            next.designClaims = (previous.designClaims || []).map(function(claim) {
              return String(claim.id) === String(claimId) ? Object.assign({}, claim, { claimEvidenceRunIds: (claim.claimEvidenceRunIds || []).filter(function(id) {
                return String(id) !== String(evidenceId);
              }) }) : claim;
            });
          }
          if (payload.edge && payload.edge.declaredBy === "annotation stance") {
            next.capturedArtifacts = (previous.capturedArtifacts || []).map(function(artifact) {
              var copy = safeJsonClone(artifact) || artifact;
              var bundle = copy && copy.data && copy.data.annotations;
              if (bundle && Array.isArray(bundle.annotations)) bundle.annotations = bundle.annotations.map(function(annotation) {
                if (String(annotation.id) !== String(evidenceId)) return annotation;
                var updated = Object.assign({}, annotation);
                delete updated.targetClaimId;
                delete updated.claimId;
                return updated;
              });
              return copy;
            });
          }
          next.updatedAt = Date.now();
          return next;
        }
        var saveEvidenceRelationship = useCallback(function(payload) {
          var claimId = graphRecordId(payload && payload.claimNode);
          var evidenceId = graphRecordId(payload && payload.evidenceNode);
          if (!claimId || !evidenceId) {
            addToast(tr(t, "research_hub.ui.this_relationship_cannot_be_saved_until", "This relationship cannot be saved until both records have stable IDs."), "error");
            return;
          }
          setJournal(function(previous) {
            var existingMatch = (previous.claimEvidenceLinks || []).filter(function(link) {
              if (!matchesGraphClaim(link, payload.claimNode, claimId)) return false;
              var origEvId = payload && payload.originalEvidenceNode ? graphRecordId(payload.originalEvidenceNode) : evidenceId;
              var ids = (link.evidenceIds || []).concat(link.counterEvidenceIds || link.counterevidenceIds || []);
              return ids.some(function(id) {
                return String(id) === String(origEvId);
              });
            })[0] || null;
            var next = previous;
            if (payload && payload.originalEvidenceNode && graphRecordId(payload.originalEvidenceNode) !== evidenceId) {
              next = removeGraphRelationshipFromJournal(next, { claimNode: payload.claimNode, evidenceNode: payload.originalEvidenceNode, edge: payload.originalEdge || null });
            }
            next = removeGraphRelationshipFromJournal(next, payload || {});
            var newLink = {
              id: researchId("relationship_"),
              claimId,
              evidenceIds: [evidenceId],
              relationship: payload.relationship || "supports",
              warrant: String(payload.warrant || "").slice(0, 900),
              methodPackId: previous.activeMethodPack || null,
              inquiryEpisodeId: previous.activeInquiryEpisodeId || null,
              ts: Date.now()
            };
            if (existingMatch && existingMatch.qualifier) newLink.qualifier = existingMatch.qualifier;
            if (existingMatch && existingMatch.rebuttal) newLink.rebuttal = existingMatch.rebuttal;
            next.claimEvidenceLinks = (next.claimEvidenceLinks || []).concat([newLink]);
            return next;
          });
          addToast(tr(t, "research_hub.ui.evidence_relationship_saved_with_its_warrant", "Evidence relationship saved with its warrant."), "success");
        }, [t, addToast]);
        var removeEvidenceRelationship = useCallback(function(payload) {
          setJournal(function(previous) {
            return removeGraphRelationshipFromJournal(previous, payload || {});
          });
          addToast(tr(t, "research_hub.ui.evidence_relationship_removed_the_underlying", "Evidence relationship removed. The underlying records were kept."), "success");
        }, [t, addToast]);
        var handlePortfolioFile = useCallback(function(event) {
          var file = event && event.target && event.target.files && event.target.files[0];
          if (!file) return;
          if (file.size > MAX_PORTFOLIO_IMPORT_BYTES) {
            setImportPreview({ ok: false, errors: [_alloE2T("research_hub.ui.import_file_too_large", "The selected file exceeds the 12 MB import limit.")] });
            event.target.value = "";
            return;
          }
          file.text().then(function(raw) {
            var parsed = parsePortfolioImport(raw);
            parsed.fileName = file.name;
            setImportPreview(parsed);
          }).catch(function() {
            setImportPreview({ ok: false, errors: [_alloE2T("research_hub.ui.import_file_unreadable", "The selected file could not be read.")] });
          });
          event.target.value = "";
        }, []);
        var applyPortfolioImport = useCallback(function(mode) {
          if (!importPreview || !importPreview.ok) return;
          var backedUp = writeRecoverySnapshot(journal, "before_import_" + mode);
          var result = mergeImportedJournal(journal, importPreview.journal, mode);
          if (!result.ok) {
            setImportPreview(Object.assign({}, importPreview, { ok: false, errors: result.errors }));
            return;
          }
          setJournal(result.journal);
          setImportPreview(null);
          hydrateResearchMedia(result.journal).then(function(hydratedRes) {
            if (hydratedRes.hydrated && hydratedRes.mediaByRef) {
              setJournalState(function(prev) {
                return applyHydratedResearchMedia(prev, hydratedRes.mediaByRef);
              });
            }
            setMediaStatus(hydratedRes.missing.length ? "missing" : hydratedRes.hydrated ? "hydrated" : "ready");
          });
          if (!backedUp) {
            addToast(tr(t, "research_hub.ui.import_done_no_backup", "Portfolio imported, but browser storage could not save a pre-import recovery snapshot."), "warning");
          } else {
            addToast(mode === "replace" ? tr(t, "research_hub.ui.portfolio_replaced_the_previous_version_is", "Portfolio replaced. The previous version is available as a recovery snapshot.") : tr(t, "research_hub.ui.portfolio_merged_the_previous_version_is", "Portfolio merged. The previous version is available as a recovery snapshot."), "success");
          }
        }, [importPreview, journal, t, addToast]);
        var restoreRecoveryPortfolio = useCallback(function() {
          var recovery = readRecoverySnapshot();
          if (!recovery.ok) {
            addToast(tr(t, "research_hub.ui.recovery_restore_failed", recovery.errors.join(" ") || "Recovery snapshot could not be restored."), "error");
            return;
          }
          writeRecoverySnapshot(journal, "before_recovery_restore");
          setJournal(recovery.journal);
          hydrateResearchMedia(recovery.journal).then(function(hydratedRes) {
            if (hydratedRes.hydrated && hydratedRes.mediaByRef) {
              setJournalState(function(prev) {
                return applyHydratedResearchMedia(prev, hydratedRes.mediaByRef);
              });
            }
            setMediaStatus(hydratedRes.missing.length ? "missing" : hydratedRes.hydrated ? "hydrated" : "ready");
          });
          addToast(tr(t, "research_hub.ui.recovery_snapshot_restored", "Recovery snapshot restored."), "success");
        }, [journal, t, addToast]);
        var setActiveLane = useCallback(function(laneId) {
          setJournal(function(prev) {
            var next = Object.assign({}, prev);
            next.activeLane = laneId;
            next.activeStage = null;
            next.updatedAt = Date.now();
            return next;
          });
        }, []);
        var selectMethodPack = useCallback(function(packId) {
          setJournal(function(prev) {
            return applyMethodPackSelection(prev, packId);
          });
        }, []);
        var setDevLevel = useCallback(function(lvl) {
          setJournal(function(prev) {
            var next = Object.assign({}, prev);
            next.devLevel = lvl;
            return next;
          });
        }, []);
        var setQuestionTitle = useCallback(function(txt) {
          setJournal(function(prev) {
            var next = Object.assign({}, prev);
            next.questionTitle = String(txt || "").slice(0, 240);
            return next;
          });
        }, []);
        var advanceCaptureQueue = function(handledId) {
          removeCaptureInboxItem(handledId);
          var remaining = readCaptureInbox();
          setCaptureInboxCount(remaining.length);
          setPendingCapture(remaining.length ? remaining[0] : null);
          setCaptureNote("");
          setCaptureUncertainty("");
          setCaptureAsEvidence(true);
        };
        var dismissPendingCapture = function() {
          if (pendingCapture) advanceCaptureQueue(pendingCapture.id);
        };
        var acceptPendingCapture = function() {
          if (!pendingCapture) return;
          if (journal.loadWarning) {
            addToast(tr(t, "research_hub.ui.capture_blocked_read_only", "Portfolio is in read-only recovery mode. Download a recovery copy before approving queued captures."), "error");
            return;
          }
          var accepted = pendingCapture;
          var learnerPrefix = _alloE2T("research_hub.ui.learner_note_prefix", " Learner note: ");
          setJournal(function(prev) {
            var now = Date.now();
            var next = Object.assign({}, prev);
            var pack = methodPackById(prev.activeMethodPack) || methodPackById("scientific_investigation");
            var episodeId = prev.activeInquiryEpisodeId;
            var episodes = Array.isArray(prev.inquiryEpisodes) ? prev.inquiryEpisodes.slice() : [];
            var history = Array.isArray(prev.methodPackHistory) ? prev.methodPackHistory.slice() : [];
            if (!episodeId) {
              episodeId = researchId("episode_");
              episodes.push({ id: episodeId, methodPackId: pack.id, laneId: pack.laneId, startedAt: now, questionAtStart: String(prev.questionTitle || "").slice(0, 240) });
              history.push({ id: pack.id, laneId: pack.laneId, episodeId, selectedAt: now });
            }
            var artifact = Object.assign({}, accepted, {
              acceptedAt: now,
              learnerNote: String(captureNote || "").trim().slice(0, 2e3),
              uncertaintyNote: String(captureUncertainty || "").trim().slice(0, 2e3),
              methodPackId: pack.id,
              inquiryEpisodeId: episodeId
            });
            artifact.integrationHealth = assessResearchArtifactIntegration(artifact);
            next.activeMethodPack = prev.activeMethodPack || pack.id;
            next.activeLane = prev.activeLane || pack.laneId;
            next.activeInquiryEpisodeId = episodeId;
            next.inquiryEpisodes = episodes;
            next.methodPackHistory = history;
            next.capturedArtifacts = (prev.capturedArtifacts || []).concat([artifact]);
            if (captureAsEvidence) {
              next.evidenceCards = (prev.evidenceCards || []).concat([{
                id: researchId("ev_tool_"),
                ts: now,
                kind: "text",
                tag: "tool evidence",
                text: artifact.summary + (artifact.learnerNote ? learnerPrefix + artifact.learnerNote : ""),
                toolArtifactId: artifact.id,
                sourceToolId: artifact.sourceToolId,
                methodPackId: pack.id,
                inquiryEpisodeId: episodeId
              }]);
            }
            next.updatedAt = now;
            return next;
          });
          addToast(tr(t, "research_hub.ui.capture_saved_toast", "Saved {title} to the Inquiry Portfolio for learner review.", { title: accepted.title }), "success");
          advanceCaptureQueue(accepted.id);
        };
        var downloadInquiryPortfolio = function() {
          var payload = {
            format: "alloflow-inquiry-portfolio",
            schemaVersion: journal.v,
            exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
            activeMethodPack: journal.activeMethodPack,
            activeInquiryEpisodeId: journal.activeInquiryEpisodeId,
            inquiryEpisodes: journal.inquiryEpisodes || [],
            integrationHealth: summarizeIntegrationHealth(journal.capturedArtifacts || []),
            inquiryAudit: buildInquiryAudit(journal),
            evidenceGraph,
            interoperability: { webAnnotation: "W3C Web Annotation Data Model", citations: "CSL-JSON", researchPackage: "RO-Crate 1.3" },
            journal
          };
          if (!downloadJsonFile("alloflow-inquiry-portfolio.json", payload)) addToast(tr(t, "research_hub.ui.portfolio_download_is_unavailable_in_this", "Portfolio download is unavailable in this browser."), "error");
        };
        var downloadPortfolioMarkdown = function() {
          var md = buildInquiryPortfolioMarkdown(journal, evidenceGraph, inquiryAudit);
          if (!downloadTextFile("alloflow-inquiry-portfolio.md", md, "text/markdown;charset=utf-8")) addToast(tr(t, "research_hub.ui.markdown_download_unavailable", "Markdown portfolio download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.markdown_downloaded", "Human-readable Inquiry Portfolio summary (.md) downloaded."), "success");
        };
        var copyBibliography = function() {
          if (!cslCitations.length) return;
          var lines = cslCitations.map(function(entry, idx) {
            return idx + 1 + ". " + formatCslReference(entry).text;
          }).join("\n");
          copyResearchText(lines).then(function(ok) {
            if (ok) {
              setBibCopyStatus(_alloE2T("research_hub.ui.bib_copied", "Bibliography copied to clipboard."));
              addToast(tr(t, "research_hub.ui.bib_copied", "Bibliography copied to clipboard."), "success");
            } else {
              setBibCopyStatus(_alloE2T("research_hub.ui.bib_copy_failed", "Clipboard access was unavailable. Use CSL citations or Markdown export instead."));
            }
          });
        };
        var downloadEvidenceGraph = function() {
          var validation = validateEvidenceGraph(evidenceGraph);
          if (!validation.ok) {
            addToast(tr(t, "research_hub.ui.evidence_graph_export_blocked_detail", "Evidence graph export blocked: {reason}", { reason: validation.errors[0] }), "error");
            return;
          }
          if (!downloadJsonFile("alloflow-evidence-graph.json", evidenceGraph)) addToast(tr(t, "research_hub.ui.evidence_graph_download_is_unavailable_in", "Evidence graph download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.evidence_graph_downloaded_with_explicit_clai", "Evidence graph downloaded with explicit claims, evidence, warrants, and counterevidence relationships."), "success");
        };
        var downloadWebAnnotations = function() {
          var annotations = buildW3CWebAnnotations(journal, evidenceGraph);
          if (!downloadJsonFile("alloflow-web-annotations.jsonld", annotations)) addToast(tr(t, "research_hub.ui.web_annotation_download_is_unavailable_in", "Web Annotation download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.w3c_web_annotation_json_ld_downloaded", "W3C Web Annotation JSON-LD downloaded."), "success");
        };
        var downloadCslCitations = function() {
          var citations = buildCslJson(journal);
          if (!downloadJsonFile("alloflow-citations.json", citations)) addToast(tr(t, "research_hub.ui.citation_download_is_unavailable_in_this", "Citation download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.csl_compatible_citation_records_downloaded", "CSL-compatible citation records downloaded."), "success");
        };
        var downloadRoCrate = function() {
          var crate = buildRoCrate(journal, evidenceGraph);
          if (!downloadJsonFile("ro-crate-metadata.json", crate)) addToast(tr(t, "research_hub.ui.ro_crate_metadata_download_is_unavailable", "RO-Crate metadata download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.ro_crate_1_3_metadata_downloaded", "RO-Crate 1.3 metadata downloaded. Keep it with the portfolio files it describes."), "success");
        };
        var downloadInteroperabilityBundle = function() {
          var bundle = buildInteroperabilityBundle(journal);
          var validation = validateInteroperabilityBundle(bundle);
          if (!validation.ok) {
            addToast(tr(t, "research_hub.ui.interoperability_export_blocked_detail", "Interoperability export blocked: {reason}", { reason: validation.errors[0] }), "error");
            return;
          }
          if (!downloadJsonFile("alloflow-inquiry-interoperability-bundle.json", bundle)) addToast(tr(t, "research_hub.ui.interoperability_bundle_download_is_unavaila", "Interoperability bundle download is unavailable in this browser."), "error");
          else addToast(tr(t, "research_hub.ui.portable_portfolio_evidence_graph_annotation", "Portable portfolio, evidence graph, annotations, citations, and RO-Crate metadata downloaded as one validated bundle."), "success");
        };
        var downloadPortfolioHtml = function() {
          var esc = function(v) {
            return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
          };
          var rawLang = String(typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en").trim();
          var safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : "en";
          var isRtl = typeof document !== "undefined" && document.documentElement && document.documentElement.dir === "rtl" || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
          var claimsHtml = (evidenceGraph && Array.isArray(evidenceGraph.claimViews) ? evidenceGraph.claimViews : []).map(function(v) {
            var rels = (v.relationships || []).map(function(r) {
              return "<li><strong>" + esc(r.edge && r.edge.type) + "</strong> \u2190 " + esc(r.evidence && r.evidence.label) + (r.edge && r.edge.warrant ? "<br><em>Warrant:</em> " + esc(r.edge.warrant) : "") + "</li>";
            }).join("");
            return '<article class="card"><h3>' + esc(v.claim && v.claim.label) + "</h3>" + (rels ? "<ul>" + rels + "</ul>" : '<p class="muted">No linked evidence yet.</p>') + "</article>";
          }).join("");
          var refsHtml = (cslCitations || []).map(function(entry) {
            var fmt = formatCslReference(entry);
            return "<li>" + esc(fmt.text) + "</li>";
          }).join("");
          var auditHtml = inquiryAudit && Array.isArray(inquiryAudit.issues) && inquiryAudit.issues.length ? "<ul>" + inquiryAudit.issues.map(function(i) {
            return "<li><strong>" + esc(i.severity) + ":</strong> " + esc(i.message) + "</li>";
          }).join("") + "</ul>" : "<p>All current reasoning and provenance checks passed.</p>";
          var hypothesisHtml = journal && (journal.hypothesis || journal.workingTheory) ? '<section class="card"><h2>Working Hypothesis / Thesis</h2><p>' + esc(journal.hypothesis || journal.workingTheory) + "</p></section>" : "";
          var evidenceList = journal && Array.isArray(journal.evidenceCards) ? journal.evidenceCards : [];
          var evidenceHtml = evidenceList.length ? "<h2>Evidence Cards (" + evidenceList.length + ")</h2><ul>" + evidenceList.map(function(ev) {
            var label = ev && (ev.title || ev.label || ev.sourceTitle || ev.summary || ev.claim) || "Evidence item";
            var note = ev && (ev.excerpt || ev.notes || ev.finding || ev.detail) || "";
            return "<li><strong>" + esc(label) + "</strong>" + (note ? " \u2014 " + esc(note) : "") + "</li>";
          }).join("") + "</ul>" : "";
          var artifactsList = journal && Array.isArray(journal.capturedArtifacts) ? journal.capturedArtifacts : [];
          var artifactsHtml = artifactsList.length ? "<h2>Captured Tool Artifacts (" + artifactsList.length + ")</h2><ul>" + artifactsList.map(function(art) {
            return "<li><strong>" + esc(art && (art.title || art.label || art.toolName) || "Artifact") + "</strong>" + (art && art.summary ? " \u2014 " + esc(art.summary) : "") + "</li>";
          }).join("") + "</ul>" : "";
          var loopBacksList = journal && Array.isArray(journal.loopBacks) ? journal.loopBacks : [];
          var loopBacksHtml = loopBacksList.length ? "<h2>Inquiry Revisions &amp; Loop-Backs (" + loopBacksList.length + ")</h2><ul>" + loopBacksList.map(function(lb) {
            return "<li>" + esc(typeof lb === "string" ? lb : lb && (lb.reason || lb.note || lb.summary || lb.detail) || "Revision recorded") + "</li>";
          }).join("") + "</ul>" : "";
          var html = '<!DOCTYPE html><html lang="' + esc(safeLang) + '"' + (isRtl ? ' dir="rtl"' : "") + `><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>` + esc(journal && journal.question || "Research Hub Inquiry Portfolio") + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;max-width:860px;margin:20px auto;padding:0 16px;color:#0f172a;background:#ffffff;line-height:1.55}h1{font-size:1.35rem;border-bottom:2px solid #312e81;padding-bottom:6px}h2{font-size:1.1rem;margin-top:20px;color:#1e293b}h3{font-size:0.98rem;margin:0 0 6px}.card{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin-bottom:10px;break-inside:avoid}.muted{color:#475569;font-size:12px}footer{margin-top:24px;border-top:1px solid #cbd5e1;padding-top:8px;font-size:11px;color:#475569}@media print{body{margin:0;padding:0}}</style></head><body><main><h1>' + esc(journal && journal.question || "Research Hub Inquiry Portfolio") + '</h1><p class="muted">Exported ' + esc((/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) + " \xB7 Reading level: " + esc(journal && journal.devLevel || "standard") + "</p>" + hypothesisHtml + "<h2>Claims &amp; Evidence</h2>" + (claimsHtml || '<p class="muted">No claims recorded yet.</p>') + evidenceHtml + artifactsHtml + loopBacksHtml + "<h2>Argument &amp; Evidence Audit</h2>" + auditHtml + (refsHtml ? "<h2>References (" + cslCitations.length + ")</h2><ol>" + refsHtml + "</ol>" : "") + "</main><footer>Generated locally by AlloFlow Research Hub.</footer></body></html>";
          if (!downloadTextFile("alloflow-research-portfolio.html", html, "text/html;charset=utf-8")) addToast("Printable portfolio download is unavailable in this browser.", "error");
          else addToast("Printable Research Hub portfolio (HTML) downloaded.", "success");
        };
        var downloadToolArtifactArchive = function() {
          var artifacts = journal.capturedArtifacts || [];
          if (!artifacts.length) {
            addToast(tr(t, "research_hub.ui.there_are_no_approved_tool_artifacts", "There are no approved tool artifacts to archive."), "info");
            return;
          }
          var linkedEvidence = (journal.evidenceCards || []).filter(function(card) {
            return card && card.toolArtifactId;
          });
          var payload = { format: "alloflow-tool-artifact-archive", schemaVersion: 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), artifacts, linkedEvidenceCards: linkedEvidence };
          if (downloadJsonFile("alloflow-tool-artifact-archive.json", payload)) {
            setArtifactArchiveReady(true);
            addToast(tr(t, "research_hub.ui.artifact_archive_downloaded_review_the_file", "Artifact archive downloaded. Review the file before choosing the removal step."), "success");
          } else addToast(tr(t, "research_hub.ui.artifact_archive_download_is_unavailable_in", "Artifact archive download is unavailable in this browser."), "error");
        };
        var removeDownloadedToolArtifacts = function() {
          if (!artifactArchiveReady) return;
          setJournal(function(prev) {
            var archivedIds = (prev.capturedArtifacts || []).map(function(artifact) {
              return artifact && artifact.id;
            }).filter(Boolean);
            var removedEvIds = (prev.evidenceCards || []).filter(function(card) {
              return card && card.toolArtifactId && archivedIds.indexOf(card.toolArtifactId) !== -1;
            }).map(function(card) {
              return card.id;
            }).filter(Boolean);
            var droppedIds = archivedIds.concat(removedEvIds);
            var next = Object.assign({}, prev);
            next.capturedArtifacts = [];
            next.evidenceCards = (prev.evidenceCards || []).filter(function(card) {
              return !card || !card.toolArtifactId || archivedIds.indexOf(card.toolArtifactId) === -1;
            });
            if (droppedIds.length && Array.isArray(prev.claimEvidenceLinks)) {
              next.claimEvidenceLinks = prev.claimEvidenceLinks.map(function(link) {
                if (!link || typeof link !== "object") return link;
                var copy = Object.assign({}, link);
                copy.evidenceIds = (link.evidenceIds || []).filter(function(id) {
                  return droppedIds.indexOf(id) === -1;
                });
                copy.counterEvidenceIds = (link.counterEvidenceIds || link.counterevidenceIds || []).filter(function(id) {
                  return droppedIds.indexOf(id) === -1;
                });
                delete copy.counterevidenceIds;
                return copy;
              }).filter(function(link) {
                return !link || (link.evidenceIds || []).length || (link.counterEvidenceIds || []).length;
              });
            }
            next.updatedAt = Date.now();
            return next;
          });
          setArtifactArchiveReady(false);
          addToast(tr(t, "research_hub.ui.downloaded_tool_artifacts_and_their_linked", "Downloaded tool artifacts and their linked evidence cards were removed from this device."), "success");
        };
        var saveLegacyArtifactContext = function(artifactId) {
          var note = String(legacyDrafts[artifactId] || "").trim().slice(0, 2e3);
          if (note.length < 12) return;
          setJournal(function(prev) {
            var next = Object.assign({}, prev);
            next.capturedArtifacts = (prev.capturedArtifacts || []).map(function(artifact) {
              if (!artifact || artifact.id !== artifactId) return artifact;
              var updated = Object.assign({}, artifact, { legacyContextNote: note, legacyReviewedAt: Date.now() });
              updated.integrationHealth = assessResearchArtifactIntegration(updated);
              return updated;
            });
            return next;
          });
          setLegacyDrafts(function(prev) {
            var next = Object.assign({}, prev);
            delete next[artifactId];
            return next;
          });
          addToast(tr(t, "research_hub.ui.legacy_context_saved_without_claiming_missin", "Legacy context saved without claiming missing original provenance."), "success");
        };
        var downloadRecoveryCopy = function() {
          var raw = safeLocal(STORAGE_KEY);
          var parsed = null;
          try {
            parsed = JSON.parse(raw || "null", safeJsonReviver);
          } catch (_) {
            parsed = { raw };
          }
          downloadJsonFile("alloflow-inquiry-portfolio-recovery.json", { exportedAt: (/* @__PURE__ */ new Date()).toISOString(), original: parsed });
        };
        var requestClearJournal = useCallback(function(event) {
          resetTriggerRef.current = event.currentTarget;
          setShowResetConfirm(true);
        }, []);
        var closeResetDialog = useCallback(function() {
          setShowResetConfirm(false);
          window.setTimeout(function() {
            var trigger = resetTriggerRef.current;
            if (trigger && trigger.isConnected && typeof trigger.focus === "function") trigger.focus();
            else if (closeButtonRef.current) closeButtonRef.current.focus();
          }, 0);
        }, []);
        closeResetDialogRef.current = closeResetDialog;
        var confirmClearJournal = useCallback(function() {
          var backupOk = writeRecoverySnapshot(journal, "before_reset");
          invalidateJournalSaves();
          skipNextCleanupSaveRef.current = true;
          if (backupOk) persistResearchMedia({ entries: [], refs: [] });
          else clearResearchMediaStore();
          var fresh = emptyJournal();
          fresh.devLevel = journal.devLevel;
          saveJournal(fresh);
          setJournal(fresh);
          closeResetDialog();
        }, [journal, closeResetDialog]);
        var toggleResearchSpeech = function() {
          if (speakingRef.current || isSpeaking) {
            stopResearchSpeech();
            return;
          }
          if (isResearchGlobalMuted()) return;
          var parts = [t("research_hub.modal_title") || "Research and Inquiry Hub."];
          if (educatorViewOn && isTeacherMode) {
            var loops = (journal.loopBacks || []).length;
            var revs = (journal.modelSnapshots || []).length + (journal.buildLog || []).length + (journal.failureLog || []).length;
            var evs = (journal.sources || []).length + (journal.capturedArtifacts || []).length + (journal.claimEvidenceLinks || []).length;
            parts.push("Educator Inquiry Health view.");
            if (journal.questionTitle) parts.push("Question: " + journal.questionTitle + ".");
            parts.push(loops + " loop-backs, " + revs + " revisions and builds, " + evs + " sources and artifacts.");
            parts.push("Grade from trajectories, not polish alone.");
          } else {
            if (researchNextMove) parts.push(researchNextMove + ".");
            if (journal.questionTitle) parts.push("Current question: " + journal.questionTitle + ".");
            if (activeLane && activeLane.label) parts.push("Active workspace: " + activeLane.label + ".");
            else parts.push(t("research_hub.lane_selector_help") || "Choose an inquiry approach. Your journal travels across every lane.");
          }
          var text = parts.join(" ").trim();
          if (!text) return;
          speakingRef.current = true;
          setIsSpeaking(true);
          try {
            var isMuted = typeof window !== "undefined" && (typeof window.__alloIsGlobalMuted === "function" ? !!window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloMuted));
            var isTtsOff = typeof window !== "undefined" && typeof window.__alloIsTtsOff === "function" && !!window.__alloIsTtsOff();
            if (isMuted || isTtsOff) {
              speakingRef.current = false;
              setIsSpeaking(false);
              return;
            }
            if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function") {
              var p = window.AlloSpeechPlayer.speak(text, {
                onEnd: function() {
                  speakingRef.current = false;
                  setIsSpeaking(false);
                },
                onError: function() {
                  speakingRef.current = false;
                  setIsSpeaking(false);
                }
              });
              if (p && typeof p.then === "function") {
                p.then(function() {
                  speakingRef.current = false;
                  setIsSpeaking(false);
                }).catch(function() {
                  speakingRef.current = false;
                  setIsSpeaking(false);
                });
              }
              return;
            }
            if (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
              var safeVol = Math.max(0, Math.min(1, Number.isFinite(Number(window.__alloVoiceVolume)) ? Number(window.__alloVoiceVolume) : 1));
              if (safeVol <= 0) {
                speakingRef.current = false;
                setIsSpeaking(false);
                return;
              }
              window.speechSynthesis.cancel();
              var u = new window.SpeechSynthesisUtterance(text);
              u.volume = safeVol;
              u.rate = Math.max(0.5, Math.min(2, Number.isFinite(Number(window.__alloPlaybackRate)) ? Number(window.__alloPlaybackRate) : 1));
              var bcp47 = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || typeof navigator !== "undefined" && navigator.language || "en-US";
              if (bcp47) u.lang = bcp47;
              u.onend = function() {
                speakingRef.current = false;
                setIsSpeaking(false);
              };
              u.onerror = function() {
                speakingRef.current = false;
                setIsSpeaking(false);
              };
              window.speechSynthesis.speak(u);
              return;
            }
          } catch (_) {
          }
          speakingRef.current = false;
          setIsSpeaking(false);
        };
        var canOpenResearchReadingSettings = rsReady || typeof window !== "undefined" && (typeof window.__alloOpenReadingSettings === "function" || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === "function" && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
        var importDiff = null;
        if (importPreview && importPreview.ok && importPreview.journal) {
          var curClaims = (journal.claims || []).length + (journal.designClaims || []).length + (journal.humanitiesPosition ? 1 : 0);
          var curEvidence = (journal.evidenceCards || []).length + (journal.sources || []).length + (journal.capturedArtifacts || []).length;
          var curRevisions = (journal.modelSnapshots || []).length + (journal.buildLog || []).length + (journal.loopBacks || []).length;
          var mergedCheck = mergeImportedJournal(journal, importPreview.journal, "merge");
          var mergedJournal = mergedCheck && mergedCheck.ok ? mergedCheck.journal : null;
          var mergedClaims = mergedJournal ? (mergedJournal.claims || []).length + (mergedJournal.designClaims || []).length + (mergedJournal.humanitiesPosition ? 1 : 0) : curClaims;
          var mergedEvidence = mergedJournal ? (mergedJournal.evidenceCards || []).length + (mergedJournal.sources || []).length + (mergedJournal.capturedArtifacts || []).length : curEvidence;
          var mergedRevisions = mergedJournal ? (mergedJournal.modelSnapshots || []).length + (mergedJournal.buildLog || []).length + (mergedJournal.loopBacks || []).length : curRevisions;
          importDiff = {
            curClaims,
            curEvidence,
            curRevisions,
            addClaims: Math.max(0, mergedClaims - curClaims),
            addEvidence: Math.max(0, mergedEvidence - curEvidence),
            addRevisions: Math.max(0, mergedRevisions - curRevisions)
          };
        }
        if (!isOpen) return null;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            role: "presentation",
            "data-help-key": "research_hub",
            "data-backdrop-dismiss-disabled": "true",
            style: {
              position: "fixed",
              inset: 0,
              zIndex: 300,
              background: "rgba(15,23,42,0.55)",
              backdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "stretch",
              justifyContent: "center",
              padding: "4vh 16px",
              overflowY: "auto"
            },
            onClick: function(e) {
              if (e.target === e.currentTarget) setShowExitHint(true);
            }
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              ref: dialogRef,
              tabIndex: -1,
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": "research-hub-dialog-title",
              "aria-describedby": "research-hub-dialog-description",
              "data-reading-theme": readingTheme && readingTheme !== "default" ? readingTheme : void 0,
              onClick: function(e) {
                e.stopPropagation();
              },
              style: {
                background: "#ffffff",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "900px",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
                maxHeight: "92vh"
              }
            },
            /* @__PURE__ */ React.createElement("div", { className: "rh-header", style: {
              padding: "16px 22px",
              background: "linear-gradient(135deg, #312e81 0%, #5b21b6 100%)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              borderRadius: "20px 20px 0 0"
            } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "12px" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "28px" } }, "\u{1F50D}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { id: "research-hub-dialog-title", style: { margin: 0, fontSize: "18px", fontWeight: 800 } }, t("research_hub.modal_title") || "Research & Inquiry Hub"), /* @__PURE__ */ React.createElement("p", { id: "research-hub-dialog-description", style: { margin: "2px 0 0", fontSize: "12px", color: "#f1f5f9", opacity: 1 } }, studentCodename ? (t("research_hub.modal_subtitle_with_codename") || "Inquiry Portfolio for ") + studentCodename : bt(t("research_hub.modal_subtitle") || "Investigate, interpret, design, source, and revise in one connected Inquiry Portfolio.")))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement(CostMeter, { t, used: journal.aiCallCount || 0, cap: MAX_AI_CALLS_PER_SESSION }), /* @__PURE__ */ React.createElement(DevLevelSelector, { t, value: journal.devLevel, onChange: setDevLevel }), isTeacherMode && typeof props.onOpenAlloSheet === "function" && /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "research_hub_allosheet_btn", onClick: function() {
              setResearchAlloOpen(true);
            }, "aria-label": _alloE2T("research_hub.ui.review_in_allosheet_research_hub_summaries", "Review in AlloSheet \u2014 Research Hub summaries"), style: { minHeight: "44px", background: "rgba(15,23,42,0.5)", color: "#fff", border: "1px solid rgba(255,255,255,0.45)", borderRadius: "999px", padding: "6px 12px", cursor: "pointer", fontSize: "12px", fontWeight: 800 } }, _alloE2T("research_hub.ui.review_in_allosheet", "Review in AlloSheet")), educatorView && isTeacherMode && /* @__PURE__ */ React.createElement(
              "button",
              {
                type: "button",
                "data-help-key": "research_hub_educator_toggle",
                onClick: function() {
                  setEducatorViewOn(!educatorViewOn);
                },
                "aria-pressed": educatorViewOn,
                "aria-label": t("research_hub.educator_view_toggle_aria") || "Toggle educator view",
                title: t("research_hub.educator_view_toggle_title") || "Educator view \u2014 read-only inquiry trajectory",
                style: {
                  minHeight: "44px",
                  background: educatorViewOn ? "#fbbf24" : "rgba(15,23,42,0.5)",
                  color: educatorViewOn ? "#7c2d12" : "#fff",
                  border: "1px solid " + (educatorViewOn ? "#fbbf24" : "rgba(255,255,255,0.3)"),
                  borderRadius: "999px",
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: 800
                }
              },
              /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F393} "),
              educatorViewOn ? t("research_hub.educator_view_on") || "Educator view" : t("research_hub.educator_view_off") || "Educator view"
            ), canOpenResearchReadingSettings && /* @__PURE__ */ React.createElement(
              "button",
              {
                type: "button",
                "data-research-hub-reading-settings": "true",
                "data-help-key": "research_hub_reading_settings",
                "aria-haspopup": "dialog",
                onClick: openResearchReadingSettings,
                "aria-label": _alloE2T("research_hub.ui.reading_settings", "Reading settings"),
                title: _alloE2T("research_hub.ui.reading_settings", "Reading settings"),
                style: {
                  minWidth: "44px",
                  minHeight: "44px",
                  background: "rgba(15,23,42,0.45)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.4)",
                  borderRadius: "8px",
                  padding: "6px 10px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 800
                }
              },
              /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "Aa")
            ), /* @__PURE__ */ React.createElement(
              "button",
              {
                type: "button",
                "data-research-hub-listen": "true",
                "data-help-key": "research_hub_listen",
                "aria-pressed": isSpeaking,
                onClick: toggleResearchSpeech,
                style: {
                  minHeight: "44px",
                  background: isSpeaking ? "#fbbf24" : "rgba(15,23,42,0.45)",
                  color: isSpeaking ? "#7c2d12" : "#fff",
                  border: "1px solid " + (isSpeaking ? "#fbbf24" : "rgba(255,255,255,0.4)"),
                  borderRadius: "8px",
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: 800
                }
              },
              isSpeaking ? _alloE2T("research_hub.ui.stop", "Stop") : _alloE2T("research_hub.ui.listen", "Listen")
            ), /* @__PURE__ */ React.createElement(
              "button",
              {
                ref: closeButtonRef,
                type: "button",
                onClick: function() {
                  stopResearchSpeech();
                  setShowExitHint(false);
                  if (typeof onClose === "function") onClose();
                },
                "aria-label": t("common.close") || "Close",
                style: {
                  minWidth: "44px",
                  minHeight: "44px",
                  background: "rgba(255,255,255,0.18)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.3)",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontSize: "15px",
                  fontWeight: 700
                }
              },
              "\u2715"
            ))),
            /* @__PURE__ */ React.createElement("div", { style: {
              padding: "20px 22px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              overflowY: "auto",
              flex: 1
            } }, /* @__PURE__ */ React.createElement("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", style: { position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0,0,0,0)", border: 0 } }, educatorViewOn ? t("research_hub.educator_view_on") || "Educator view" : activeLane ? activeLane.label : t("research_hub.method_selector_title") || "Choose an inquiry approach"), showExitHint && /* @__PURE__ */ React.createElement("div", { className: "rh-callout", "data-research-exit-hint": "true", role: "status", "aria-live": "polite", style: { display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "12px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1e3a8a" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "16px" } }, "\u{1F4BE}"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, fontSize: "12px", lineHeight: 1.5 } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.your_research_hub_stayed_open", "Your Research Hub stayed open.")), " ", _alloE2T("research_hub.ui.clicking_outside_no_longer_closes_it", "Clicking outside no longer closes it, so downloads, resource packs, and saved files are less likely to interrupt your work. Use Close or press Escape when you are finished.")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              setShowExitHint(false);
            }, "aria-label": _alloE2T("research_hub.ui.got_it_dismiss_saved_work_reminder", "Got it \u2014 dismiss saved-work reminder"), style: { minHeight: "44px", border: "1px solid #bfdbfe", borderRadius: "8px", background: "#fff", color: "#1e40af", padding: "8px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer" } }, _alloE2T("research_hub.ui.got_it", "Got it"))), journal.loadWarning && /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "alert", "data-research-recovery-warning": "true", style: { padding: "12px 14px", borderRadius: "12px", border: "1px solid #f59e0b", background: "#fffbeb", color: "#78350f" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.read_only_recovery_mode", "Read-only recovery mode")), /* @__PURE__ */ React.createElement("p", { style: { margin: "4px 0 8px", fontSize: "12px", lineHeight: 1.5 } }, journal.loadWarning), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: downloadRecoveryCopy, style: { minHeight: "44px", padding: "7px 11px", borderRadius: "9px", border: "1px solid #d97706", background: "#fff", color: "#92400e", fontWeight: 800, cursor: "pointer" } }, _alloE2T("research_hub.ui.download_untouched_recovery_copy", "Download untouched recovery copy"))), researchAlloOpen && /* @__PURE__ */ React.createElement(
              ResearchAlloSheetReviewDialog,
              {
                isOpen: researchAlloOpen,
                readingTheme,
                artifact: researchAlloArtifact,
                dateRange: researchAlloDateRange,
                datasets: researchAlloDatasets,
                onChangeDateRange: setResearchAlloDateRange,
                onChangeDataset: function(key, value) {
                  setResearchAlloDatasets(function(previous) {
                    var next = Object.assign({}, previous);
                    next[key] = value;
                    return next;
                  });
                },
                onClose: function() {
                  setResearchAlloOpen(false);
                },
                onTransfer: openResearchAlloSheet
              }
            ), pendingCapture && /* @__PURE__ */ React.createElement("section", { className: "rh-card", "data-research-capture-review": "true", "aria-labelledby": "research-capture-review-title", style: { padding: "14px", borderRadius: "15px", border: "2px solid #0d9488", background: "linear-gradient(135deg,#f0fdfa,#ffffff)" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.6px", color: "#0f766e" } }, _alloE2T("research_hub.ui.tool_artifact_awaiting_your_approval", "Tool artifact awaiting your approval")), /* @__PURE__ */ React.createElement("h3", { id: "research-capture-review-title", style: { margin: "3px 0 0", fontSize: "15px", color: "#134e4a" } }, pendingCapture.title), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "3px", fontSize: "12px", color: "#475569" } }, pendingCapture.sourceToolName + " \xB7 " + pendingCapture.artifactKind)), /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", fontWeight: 900, color: "#0f766e" } }, _alloE2T("research_hub.ui.queued_count", "{count} queued", { count: captureInboxCount }))), /* @__PURE__ */ React.createElement("p", { style: { margin: "9px 0 0", fontSize: "12px", lineHeight: 1.55, color: "#334155" } }, pendingCapture.summary), pendingCapture.privacyFindings && pendingCapture.privacyFindings.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "rh-callout", "data-capture-privacy-findings": "true", style: { marginTop: "8px", padding: "7px 9px", borderRadius: "9px", background: "#f5f3ff", border: "1px solid #c4b5fd", fontSize: "12px", color: "#5b21b6" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.automated_privacy_checks", "Automated privacy checks:")), " ", pendingCapture.privacyFindings.map(function(finding) {
              return finding.code + (finding.count ? " \xD7" + finding.count : "");
            }).join(" \xB7 ")), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: { marginTop: "8px", padding: "8px 10px", borderRadius: "9px", background: "#ecfeff", fontSize: "12px", color: "#155e75" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.privacy_provenance", "Privacy/provenance:")), " ", pendingCapture.provenance && pendingCapture.provenance.privacy || _alloE2T("research_hub.ui.no_raw_files_or_direct_identifiers", "No raw files or direct identifiers included.")), pendingCapture.integrationContract ? /* @__PURE__ */ React.createElement("details", { className: "rh-subcard", "data-capture-integration-contract": "true", style: { marginTop: "8px", padding: "7px 9px", borderRadius: "9px", border: "1px solid #99f6e4", background: "#f0fdfa", fontSize: "12px", color: "#134e4a" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", fontWeight: 900, minHeight: "44px", display: "flex", alignItems: "center" } }, _alloE2T("research_hub.ui.tool_contract_reproducibility_receipt", "Tool contract & reproducibility receipt \xB7"), " ", pendingCapture.reproducibilityReceipt && pendingCapture.reproducibilityReceipt.status || "missing"), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "6px", display: "grid", gap: "3px" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.declared_version", "Declared version:")), " ", pendingCapture.integrationContract.version || pendingCapture.sourceToolVersion || "unknown"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.license", "License:")), " ", pendingCapture.integrationContract.license && (pendingCapture.integrationContract.license.spdx || pendingCapture.integrationContract.license.name) || _alloE2T("research_hub.ui.not_declared", "not declared")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.citation_guidance", "Citation guidance:")), " ", pendingCapture.integrationContract.citation && pendingCapture.integrationContract.citation.text || _alloE2T("research_hub.ui.not_declared", "not declared")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.supported_approaches", "Supported approaches:")), " ", (pendingCapture.integrationContract.supportedMethodPacks || []).join(", ") || _alloE2T("research_hub.ui.not_declared", "not declared")), pendingCapture.reproducibilityReceipt && pendingCapture.reproducibilityReceipt.missingFields && pendingCapture.reproducibilityReceipt.missingFields.length > 0 && /* @__PURE__ */ React.createElement("div", { style: { color: "#92400e" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.receipt_gaps", "Receipt gaps:")), " ", pendingCapture.reproducibilityReceipt.missingFields.join(", ")), pendingCapture.reproducibilityReceipt && pendingCapture.reproducibilityReceipt.limitations && pendingCapture.reproducibilityReceipt.limitations.length > 0 && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.declared_limitations", "Declared limitations:")), " ", pendingCapture.reproducibilityReceipt.limitations.join(" \xB7 ")))) : /* @__PURE__ */ React.createElement("div", { className: "rh-callout", "data-capture-unregistered-warning": "true", style: { marginTop: "8px", padding: "7px 9px", borderRadius: "9px", border: "1px solid #fcd34d", background: "#fffbeb", fontSize: "12px", color: "#92400e" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.unregistered_integration", "Unregistered integration:")), " ", _alloE2T("research_hub.ui.no_versioned_contract_license_citation_or", "no versioned contract, license, citation, or tool-specific receipt requirements were provided. Review carefully before approval.")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "10px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: "10px" } }, /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, _alloE2T("research_hub.ui.what_do_you_notice_or_infer", "What do you notice or infer?"), " ", /* @__PURE__ */ React.createElement("span", { style: { color: "#b91c1c" } }, _alloE2T("research_hub.ui.required", "(required)")), /* @__PURE__ */ React.createElement("textarea", { value: captureNote, onChange: function(e) {
              setCaptureNote(e.target.value.slice(0, 2e3));
            }, rows: 3, maxLength: 2e3, style: { display: "block", width: "100%", marginTop: "4px", border: "1px solid #94a3b8", borderRadius: "8px", padding: "8px", font: "inherit", fontSize: "12px" } })), /* @__PURE__ */ React.createElement("label", { style: { fontSize: "12px", fontWeight: 800, color: "#334155" } }, _alloE2T("research_hub.ui.what_remains_uncertain_or_needs_another", "What remains uncertain or needs another source?"), /* @__PURE__ */ React.createElement("textarea", { value: captureUncertainty, onChange: function(e) {
              setCaptureUncertainty(e.target.value.slice(0, 2e3));
            }, rows: 3, maxLength: 2e3, style: { display: "block", width: "100%", marginTop: "4px", border: "1px solid #94a3b8", borderRadius: "8px", padding: "8px", font: "inherit", fontSize: "12px" } }))), /* @__PURE__ */ React.createElement("label", { style: { marginTop: "9px", display: "flex", alignItems: "center", minHeight: "44px", gap: "8px", fontSize: "12px", color: "#334155" } }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: captureAsEvidence, onChange: function(e) {
              setCaptureAsEvidence(e.target.checked);
            } }), _alloE2T("research_hub.ui.also_create_an_evidence_card_linked", "Also create an evidence card linked to this tool artifact.")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "11px", display: "flex", justifyContent: "flex-end", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: dismissPendingCapture, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "9px", border: "1px solid #94a3b8", background: "#fff", color: "#334155", fontWeight: 800, cursor: "pointer" } }, _alloE2T("research_hub.ui.dismiss_artifact", "Dismiss artifact")), /* @__PURE__ */ React.createElement("button", { type: "button", "data-capture-consent": "true", disabled: captureNote.trim().length < 12 || !!journal.loadWarning, onClick: acceptPendingCapture, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "9px", border: 0, background: captureNote.trim().length >= 12 && !journal.loadWarning ? "#0f766e" : "#e2e8f0", color: captureNote.trim().length >= 12 && !journal.loadWarning ? "#fff" : "#334155", fontWeight: 900, cursor: captureNote.trim().length >= 12 && !journal.loadWarning ? "pointer" : "not-allowed" } }, _alloE2T("research_hub.ui.approve_and_save_to_portfolio", "Approve and save to portfolio")))), "            ", /* @__PURE__ */ React.createElement(
              "section",
              {
                className: "rh-card",
                "data-research-command": "true",
                "data-help-key": "research_hub_command_center",
                "aria-labelledby": "research-command-title",
                style: {
                  overflow: "hidden",
                  borderRadius: "16px",
                  border: "1px solid #c7d2fe",
                  background: "linear-gradient(135deg, #eef2ff 0%, #ffffff 52%, #f0fdfa 100%)",
                  boxShadow: "0 8px 24px rgba(67,56,202,0.08)"
                }
              },
              /* @__PURE__ */ React.createElement("div", { style: { padding: "16px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: "16px" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, letterSpacing: "1.4px", textTransform: "uppercase", color: "#4f46e5" } }, _alloE2T("research_hub.ui.inquiry_command_center", "Inquiry command center")), /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "12px", fontWeight: 800, color: saveStatus === "saved" ? "#047857" : saveStatus === "read-only" ? "#92400e" : saveStatus === "save unavailable" ? "#b91c1c" : "#1d4ed8" } }, saveStatus === "saved" ? _alloE2T("research_hub.ui.saved_2", "\u2713 Saved") : saveStatus === "read-only" ? _alloE2T("research_hub.ui.read_only_recovery", "Read-only recovery") : saveStatus === "save unavailable" ? _alloE2T("research_hub.ui.save_unavailable", "Save unavailable") : _alloE2T("research_hub.ui.saving", "\u2022 Saving..."))), /* @__PURE__ */ React.createElement("h3", { id: "research-command-title", style: { margin: "4px 0 0", fontSize: "18px", fontWeight: 900, color: "#0f172a" } }, researchNextMove), /* @__PURE__ */ React.createElement("p", { style: { margin: "5px 0 0", fontSize: "13px", lineHeight: 1.55, color: "#475569" } }, bt(_alloE2T("research_hub.ui.your_journal_travels_across_every_lane", "Your journal travels across every lane. Change lenses without losing evidence, models, sources, or revisions."))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "12px", height: "8px", borderRadius: "999px", overflow: "hidden", background: "#e0e7ff" }, role: "progressbar", "aria-label": _alloE2T("research_hub.ui.inquiry_progress", "Inquiry progress"), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": researchProgress }, /* @__PURE__ */ React.createElement("div", { style: { width: researchProgress + "%", height: "100%", borderRadius: "999px", background: "linear-gradient(90deg,#4f46e5,#14b8a6)", transition: "width 180ms ease" } })), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "8px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: "6px" } }, researchMilestones.map(function(step, index) {
                return /* @__PURE__ */ React.createElement("div", { key: step.label, style: { fontSize: "12px", fontWeight: 800, color: step.complete ? "#047857" : "#475569" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, step.complete ? "\u2713" : index + 1, " "), step.label);
              }))), /* @__PURE__ */ React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "8px" } }, [
                { label: _alloE2T("research_hub.ui.evidence", "Evidence"), value: (journal.evidenceCards || []).length },
                { label: _alloE2T("research_hub.ui.sources", "Sources"), value: (journal.sources || []).length },
                { label: _alloE2T("research_hub.ui.idea_versions", "Idea versions"), value: (journal.modelSnapshots || []).length + (journal.framings || []).length + (journal.candidateConcepts || []).length },
                { label: _alloE2T("research_hub.ui.revisions", "Revisions"), value: (journal.loopBacks || []).length }
              ].map(function(metric) {
                return /* @__PURE__ */ React.createElement("div", { key: metric.label, className: "rh-subcard", style: { borderRadius: "12px", border: "1px solid #ffffff", background: "rgba(255,255,255,0.88)", padding: "10px", boxShadow: "0 2px 8px rgba(15,23,42,0.05)" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "18px", fontWeight: 900, color: "#1e293b" } }, metric.value), /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px", color: "#475569" } }, metric.label));
              })))
            ), /* @__PURE__ */ React.createElement("div", { className: "rh-card", style: {
              padding: "12px 14px",
              borderRadius: "12px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            } }, /* @__PURE__ */ React.createElement(
              "label",
              {
                htmlFor: "research-hub-question-title",
                style: { fontSize: "12px", fontWeight: 800, color: "#1e293b" }
              },
              /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2728 "),
              t("research_hub.question_label") || "What are you investigating?"
            ), /* @__PURE__ */ React.createElement("p", { id: "research-hub-question-help", style: { margin: 0, fontSize: "12px", color: "#475569", lineHeight: 1.5 } }, bt(t("research_hub.question_help") || "A few words in your own voice. You can change this any time as your question evolves \u2014 loops are first-class here.")), /* @__PURE__ */ React.createElement(
              "textarea",
              {
                id: "research-hub-question-title",
                "aria-describedby": "research-hub-question-help",
                "data-help-key": "research_hub_question",
                value: journal.questionTitle,
                onChange: function(e) {
                  setQuestionTitle(e.target.value);
                },
                placeholder: t("research_hub.question_placeholder") || 'e.g., "Why do the fish in fisherlab cluster at dawn?" or "How should our town respond to noise complaints?"',
                rows: 2,
                maxLength: 240,
                style: {
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontFamily: "inherit",
                  fontSize: "13px",
                  resize: "vertical",
                  minHeight: "50px"
                }
              }
            ), /* @__PURE__ */ React.createElement("div", { "data-research-question-coach": "true", style: { display: "flex", flexDirection: "column", gap: "8px" } }, !researchQuestionText && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { marginBottom: "6px", fontSize: "12px", fontWeight: 800, color: "#475569" } }, _alloE2T("research_hub.ui.need_a_starting_shape_choose_a", "Need a starting shape? Choose a stem, then make it yours.")), /* @__PURE__ */ React.createElement("div", { "data-help-key": "research_hub_question_starters", style: { display: "flex", flexWrap: "wrap", gap: "6px" }, role: "group", "aria-label": _alloE2T("research_hub.ui.inquiry_question_starters", "Inquiry question starters") }, [
              "What patterns do you notice in ",
              "How might we improve ",
              "Why does this change when ",
              "Whose perspectives are missing from "
            ].map(function(stem) {
              return /* @__PURE__ */ React.createElement("button", { key: stem, type: "button", className: "rh-btn-sec", onClick: function() {
                setQuestionTitle(stem);
              }, style: { minHeight: "44px", border: "1px solid #c7d2fe", borderRadius: "999px", background: "#eef2ff", color: "#3730a3", padding: "8px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer" } }, stem.trim() + "...");
            }))), researchQuestionText && /* @__PURE__ */ React.createElement("div", { className: "rh-subcard", style: { display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: "10px", alignItems: "center", borderRadius: "10px", background: researchQuestionReady === researchQuestionSignals.length ? "#ecfdf5" : "#ffffff", border: "1px solid " + (researchQuestionReady === researchQuestionSignals.length ? "#a7f3d0" : "#e2e8f0"), padding: "8px 10px" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: "5px" } }, researchQuestionSignals.map(function(signal) {
              return /* @__PURE__ */ React.createElement("span", { key: signal.label, className: "rh-callout", style: { borderRadius: "999px", padding: "3px 7px", fontSize: "12px", fontWeight: 800, background: signal.met ? "#d1fae5" : "#f1f5f9", color: signal.met ? "#047857" : "#475569" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, signal.met ? "\u2713 " : "\u25CB "), signal.label);
            })), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "right", whiteSpace: "nowrap" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, color: researchQuestionReady === 4 ? "#047857" : "#4338ca" } }, researchQuestionReady === 4 ? _alloE2T("research_hub.ui.ready_to_investigate", "Ready to investigate") : researchQuestionReady + _alloE2T("research_hub.ui.4_signals", "/4 signals")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "1px", fontSize: "12px", color: "#475569" } }, researchQuestionWords + (" " + _alloE2T("research_hub.ui.words", "words -") + " ") + researchQuestionText.length + _alloE2T("research_hub.ui.240_characters", "/240 characters")))))), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: {
              padding: "10px 12px",
              borderRadius: "12px",
              background: "#fffbeb",
              border: "1px solid #fcd34d",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap"
            } }, /* @__PURE__ */ React.createElement(SuggestionBadge, { t }), /* @__PURE__ */ React.createElement("p", { style: { margin: 0, fontSize: "12px", color: "#78350f", lineHeight: 1.5, flex: 1, minWidth: "200px" } }, bt(t("research_hub.ai_convention_banner") || "AlloBot helps by asking questions and surfacing alternatives. It will not write your model, your hypothesis, your argument, or your trade-off decisions for you. You author your work; AlloBot critiques."))), educatorViewOn && educatorView && isTeacherMode ? /* @__PURE__ */ React.createElement(
              EducatorViewShell,
              {
                t,
                journal,
                onExit: function() {
                  setEducatorViewOn(false);
                },
                educatorView,
                primitives: {
                  SuggestionBadge,
                  ExemplarPair,
                  VoiceNoteBlock,
                  CostMeter,
                  DevLevelSelector
                },
                constants: {
                  MAX_AI_CALLS_PER_SESSION,
                  ANSWER_HARD_CAP,
                  VOICE_NOTE_MAX_SECONDS
                }
              }
            ) : (
              /* Lane selector OR active-lane workspace */
              !activeLane ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", { style: { margin: "4px 0 0", fontSize: "14px", fontWeight: 800, color: "#1e293b" } }, t("research_hub.method_selector_title") || "Choose an inquiry approach (switch any time)"), /* @__PURE__ */ React.createElement("p", { style: { margin: 0, fontSize: "13px", color: "#475569", lineHeight: 1.55 } }, bt(t("research_hub.lane_selector_help") || "Six approaches open three connected workspaces. Your question, sources, evidence, voice notes, models, framings, and revision history stay together in one Inquiry Portfolio.")), researchMethodMatch ? /* @__PURE__ */ React.createElement("div", { "data-research-lane-match": "true", style: { display: "flex", alignItems: "flex-start", gap: "10px", padding: "12px 14px", borderRadius: "14px", border: "1px solid #c7d2fe", background: "linear-gradient(90deg,#eef2ff,#f8fafc)", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "24px" } }, researchMethodMatch.icon), /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 260px" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.8px", color: "#4f46e5" } }, _alloE2T("research_hub.ui.possible_approach_match_based_only_on", "Possible approach match - based only on words in your question")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "2px", fontSize: "13px", fontWeight: 900, color: "#1e293b" } }, researchMethodMatch.label), /* @__PURE__ */ React.createElement("p", { style: { margin: "3px 0 0", fontSize: "12px", lineHeight: 1.5, color: "#475569" } }, researchMethodMatch.reason), /* @__PURE__ */ React.createElement("p", { style: { margin: "3px 0 0", fontSize: "12px", color: "#475569" } }, _alloE2T("research_hub.ui.this_is_not_a_verdict_try", "This is not a verdict. Try another approach whenever a different method reveals something useful."))), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: function() {
                var pack = methodPackById(researchMethodMatch.packId);
                if (pack) selectMethodPack(pack.id);
              }, style: { flexShrink: 0, minHeight: "44px", border: 0, borderRadius: "9px", background: "#4f46e5", color: "#fff", padding: "8px 14px", fontSize: "12px", fontWeight: 900, cursor: "pointer" } }, _alloE2T("research_hub.ui.try_this_approach", "Try this approach"))) : researchQuestionText ? /* @__PURE__ */ React.createElement("div", { "data-research-lane-match": "true", style: { padding: "10px 12px", borderRadius: "12px", border: "1px solid #e2e8f0", background: "#f8fafc", fontSize: "12px", color: "#475569" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.no_single_lens_dominates", "No single lens dominates.")), " ", _alloE2T("research_hub.ui.choose_the_approach_that_matches_what", "Choose the approach that matches what you want to do first; your Inquiry Portfolio will travel with you.")) : null, /* @__PURE__ */ React.createElement("div", { style: {
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "12px"
              } }, METHOD_PACKS.map(function(pack) {
                var lane = lanes.filter(function(L) {
                  return L.id === pack.laneId;
                })[0];
                var selectedBefore = journal.activeMethodPack === pack.id;
                return /* @__PURE__ */ React.createElement(
                  "button",
                  {
                    key: pack.id,
                    type: "button",
                    "data-research-method-pack": pack.id,
                    "data-research-lane": pack.laneId,
                    "data-help-key": "research_hub_method_" + pack.id,
                    onClick: function() {
                      selectMethodPack(pack.id);
                    },
                    style: {
                      minHeight: "44px",
                      padding: "16px",
                      borderRadius: "14px",
                      border: "1px solid " + pack.border,
                      background: pack.background,
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      transition: "transform 0.15s, box-shadow 0.15s"
                    },
                    onMouseEnter: function(e) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                    },
                    onMouseLeave: function(e) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  },
                  /* @__PURE__ */ React.createElement("span", { style: { display: "flex", alignItems: "center", gap: "10px", width: "100%" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "30px" } }, pack.icon), /* @__PURE__ */ React.createElement("span", { style: { display: "block" } }, /* @__PURE__ */ React.createElement("span", { style: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("span", { style: { margin: 0, fontSize: "14px", fontWeight: 800, color: "#1e293b" } }, pack.label), researchMethodMatch && researchMethodMatch.packId === pack.id && /* @__PURE__ */ React.createElement("span", { style: { borderRadius: "999px", padding: "2px 6px", background: "#4f46e5", color: "#fff", fontSize: "12px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.4px" } }, _alloE2T("research_hub.ui.approach_match", "Approach match")), selectedBefore && /* @__PURE__ */ React.createElement("span", { style: { borderRadius: "999px", padding: "2px 6px", background: "#dcfce7", color: "#166534", fontSize: "12px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.4px" } }, _alloE2T("research_hub.ui.current_approach", "Current approach"))), /* @__PURE__ */ React.createElement("span", { style: { display: "block", margin: "2px 0 0", fontSize: "12px", fontWeight: 800, color: pack.color } }, pack.family))),
                  /* @__PURE__ */ React.createElement("span", { style: { display: "block", margin: 0, fontSize: "12px", color: "#475569", lineHeight: 1.5 } }, bt(pack.blurb)),
                  /* @__PURE__ */ React.createElement("span", { style: { display: "block", width: "100%", padding: "8px 9px", borderRadius: "9px", background: "rgba(255,255,255,0.78)", border: "1px solid " + pack.border } }, /* @__PURE__ */ React.createElement("span", { style: { display: "block", fontSize: "12px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.45px", color: pack.color } }, _alloE2T("research_hub.ui.what_rigor_looks_like", "What rigor looks like")), /* @__PURE__ */ React.createElement("span", { style: { display: "block", marginTop: "2px", fontSize: "12px", lineHeight: 1.45, color: "#475569" } }, bt(pack.rigor))),
                  /* @__PURE__ */ React.createElement("span", { style: { marginTop: "auto", width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", fontWeight: 800, color: "#475569" } }, pack.bestFor), /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", fontWeight: 900, color: pack.color } }, _alloE2T("research_hub.ui.open_approach", "Open approach"), " ", "\u2192")),
                  lane && lane._placeholder && /* @__PURE__ */ React.createElement("span", { style: {
                    alignSelf: "flex-start",
                    padding: "3px 8px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: 800,
                    background: "#fef3c7",
                    color: "#92400e",
                    border: "1px solid #fbbf24",
                    textTransform: "uppercase",
                    letterSpacing: "0.4px"
                  } }, t("research_hub.lane_coming_soon") || "Failed to load")
                );
              }))) : activeLane._placeholder ? /* @__PURE__ */ React.createElement(PlaceholderLaneView, { t, lane: activeLane, onBack: function() {
                setActiveLane(null);
              } }) : /* @__PURE__ */ React.createElement(
                ActiveLaneView,
                {
                  t,
                  lane: activeLane,
                  journal,
                  setJournal,
                  ask,
                  onBack: function() {
                    setActiveLane(null);
                  },
                  deps: props
                }
              )
            ), /* @__PURE__ */ React.createElement("details", { "data-help-key": "research_hub_voice_scratchpad", style: {
              padding: "12px 14px",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              background: "#f8fafc"
            } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 800, color: "#1e293b" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F3A4} "), t("research_hub.scratch_voice_summary") || "Open a voice scratchpad"), /* @__PURE__ */ React.createElement("p", { style: { margin: "8px 0", fontSize: "12px", color: "#475569", lineHeight: 1.55 } }, bt(t("research_hub.scratch_voice_help") || "Talk through your thinking. Voice notes live in your inquiry journal and survive across stages and lanes.")), /* @__PURE__ */ React.createElement(
              VoiceNoteBlock,
              {
                t,
                initialBase64: journal.stageNotes && journal.stageNotes.scratch && journal.stageNotes.scratch.audioBase64,
                initialDuration: journal.stageNotes && journal.stageNotes.scratch && journal.stageNotes.scratch.durationS || 0,
                onChange: function(v) {
                  setJournal(function(prev) {
                    var next = Object.assign({}, prev);
                    next.stageNotes = Object.assign({}, prev.stageNotes || {});
                    next.stageNotes.scratch = { text: "", audioBase64: v.audioBase64, durationS: v.durationS, ts: Date.now() };
                    return next;
                  });
                },
                label: t("research_hub.scratch_voice_label") || "Scratchpad voice note"
              }
            )), /* @__PURE__ */ React.createElement("details", { "data-research-backpack": "true", "data-inquiry-portfolio": "true", "data-help-key": "research_hub_portfolio", style: {
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              boxShadow: "0 4px 14px rgba(15,23,42,0.05)"
            } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", boxSizing: "border-box", padding: "12px 14px", scrollMarginBlock: "96px", listStylePosition: "inside", background: "linear-gradient(90deg,#f8fafc,#eef2ff)" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "16px" } }, "\u{1F392} "), /* @__PURE__ */ React.createElement("span", { style: { fontSize: "12px", fontWeight: 900, color: "#1e293b" } }, t("research_hub.journal_state_summary") || "Inquiry Portfolio"), /* @__PURE__ */ React.createElement("span", { "data-research-save-status": "true", role: "status", "aria-live": "polite", style: { marginInlineStart: "8px", borderRadius: "999px", padding: "3px 7px", background: saveStatus === "saved" ? "#d1fae5" : saveStatus === "read-only" ? "#fef3c7" : "#dbeafe", color: saveStatus === "saved" ? "#047857" : saveStatus === "read-only" ? "#92400e" : "#1d4ed8", fontSize: "12px", fontWeight: 900 } }, saveStatus === "saved" ? _alloE2T("research_hub.ui.saved_on_this_device", "Saved on this device") : saveStatus === "read-only" ? _alloE2T("research_hub.ui.read_only_recovery", "Read-only recovery") : saveStatus === "save unavailable" ? _alloE2T("research_hub.ui.save_unavailable", "Save unavailable") : _alloE2T("research_hub.ui.saving_latest_changes", "Saving latest changes...")), /* @__PURE__ */ React.createElement("span", { style: { marginInlineStart: "8px", fontSize: "12px", color: "#475569" } }, researchProgress + _alloE2T("research_hub.ui.inquiry_progress_2", "% inquiry progress"))), /* @__PURE__ */ React.createElement("div", { style: { padding: "14px", borderTop: "1px solid #e2e8f0" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: "8px" } }, [
              { icon: "\u{1F4CC}", label: _alloE2T("research_hub.ui.evidence", "Evidence"), value: (journal.evidenceCards || []).length, detail: _alloE2T("research_hub.ui.metric_detail_evidence", "observations and records") },
              { icon: "\u{1F9F0}", label: _alloE2T("research_hub.ui.tool_artifacts_2", "Tool artifacts"), value: (journal.capturedArtifacts || []).length, detail: _alloE2T("research_hub.ui.metric_detail_artifacts", "approved provenance captures") },
              { icon: "\u{1F9ED}", label: _alloE2T("research_hub.ui.episodes", "Episodes"), value: (journal.inquiryEpisodes || []).length, detail: _alloE2T("research_hub.ui.metric_detail_episodes", "documented method shifts") },
              { icon: "\u{1F517}", label: _alloE2T("research_hub.ui.sources", "Sources"), value: (journal.sources || []).length, detail: _alloE2T("research_hub.ui.metric_detail_sources", "sources logged") },
              { icon: "\u{1F4A1}", label: _alloE2T("research_hub.ui.ideas", "Ideas"), value: (journal.modelSnapshots || []).length + (journal.candidateConcepts || []).length + (journal.framings || []).length, detail: _alloE2T("research_hub.ui.metric_detail_ideas", "models, concepts, framings") },
              { icon: "\u{1F4AC}", label: _alloE2T("research_hub.ui.positions", "Positions"), value: (journal.claims || []).length + (journal.designClaims || []).length + (journal.compositions || []).length, detail: _alloE2T("research_hub.ui.metric_detail_positions", "claims and compositions") },
              { icon: "\u{1F504}", label: _alloE2T("research_hub.ui.revisions", "Revisions"), value: (journal.loopBacks || []).length, detail: _alloE2T("research_hub.ui.metric_detail_revisions", "documented loop-backs") }
            ].map(function(item) {
              return /* @__PURE__ */ React.createElement("div", { key: item.label, className: "rh-subcard", style: { borderRadius: "12px", border: "1px solid #e2e8f0", background: "#f8fafc", padding: "10px" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { fontSize: "17px" } }, item.icon), /* @__PURE__ */ React.createElement("strong", { style: { fontSize: "18px", color: "#1e293b" } }, item.value)), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "3px", fontSize: "12px", fontWeight: 900, color: "#334155" } }, item.label), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "1px", fontSize: "12px", color: "#475569" } }, item.detail));
            })), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "10px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "8px" } }, /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: { borderRadius: "12px", border: "1px solid #e0e7ff", background: "#eef2ff", padding: "10px" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#4f46e5" } }, _alloE2T("research_hub.ui.current_context", "Current context")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", fontSize: "12px", color: "#334155" } }, (DEV_LEVELS.filter(function(l) {
              return l.key === journal.devLevel;
            })[0] || { long: journal.devLevel }).long + (" " + _alloE2T("research_hub.ui.reading_level", "reading level -") + " ") + (activeMethodPack ? activeMethodPack.label + " / " : "") + (activeLane ? activeLane.label : _alloE2T("research_hub.ui.no_workspace_selected", "No workspace selected")))), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: { borderRadius: "12px", border: "1px solid #ccfbf1", background: "#f0fdfa", padding: "10px" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#0f766e" } }, _alloE2T("research_hub.ui.portfolio_continuity", "Portfolio continuity")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", fontSize: "12px", color: "#334155" } }, _alloE2T("research_hub.ui.everything_here_travels_with_you_when", "Everything here travels with you when you switch inquiry approaches or workspaces."))), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", style: { borderRadius: "12px", border: "1px solid #fde68a", background: "#fffbeb", padding: "10px" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", fontWeight: 900, textTransform: "uppercase", color: "#b45309" } }, _alloE2T("research_hub.ui.ai_questions", "AI questions")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", fontSize: "12px", color: "#334155" } }, (journal.aiCallCount || 0) + " of " + MAX_AI_CALLS_PER_SESSION + (" " + _alloE2T("research_hub.ui.used_this_session_your_authored_work", "used this session - your authored work is not counted."))))), /* @__PURE__ */ React.createElement("div", { className: "rh-callout", "data-research-storage-health": "true", style: { marginTop: "12px", padding: "9px 10px", borderRadius: "10px", border: "1px solid " + (storageHealth.status === "healthy" ? "#bfdbfe" : storageHealth.status === "warning" ? "#fcd34d" : "#fca5a5"), background: storageHealth.status === "healthy" ? "#eff6ff" : storageHealth.status === "warning" ? "#fffbeb" : "#fef2f2", fontSize: "12px", color: "#334155" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", gap: "8px" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.local_portfolio_storage", "Local portfolio storage")), /* @__PURE__ */ React.createElement("span", null, storageHealth.percent, _alloE2T("research_hub.ui.of_the_4_mb_alloflow_safety", "% of the 4 MB AlloFlow safety budget"))), /* @__PURE__ */ React.createElement("div", { role: "progressbar", "aria-label": _alloE2T("research_hub.ui.research_portfolio_local_storage", "Research portfolio local storage"), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.min(100, storageHealth.percent), style: { marginTop: "5px", height: "6px", borderRadius: "999px", overflow: "hidden", background: "#e2e8f0" } }, /* @__PURE__ */ React.createElement("div", { style: { width: Math.min(100, storageHealth.percent) + "%", height: "100%", background: storageHealth.status === "healthy" ? "#2563eb" : storageHealth.status === "warning" ? "#d97706" : "#dc2626" } })), storageHealth.status !== "healthy" && /* @__PURE__ */ React.createElement("div", { style: { marginTop: "6px", color: storageHealth.status === "warning" ? "#92400e" : "#991b1b" } }, _alloE2T("research_hub.ui.download_the_portfolio_or_artifact_archive", "Download the portfolio or artifact archive now. Large audio and tool artifacts can exceed browser storage even when the interface remains open.")), saveStatus === "save unavailable" && /* @__PURE__ */ React.createElement("div", { role: "alert", style: { marginTop: "6px", color: "#991b1b", fontWeight: 900 } }, _alloE2T("research_hub.ui.the_latest_write_failed_saved_is", "The latest write failed. \u201CSaved\u201D is not being shown; download your portfolio before closing this page."))), legacyArtifacts.length > 0 && /* @__PURE__ */ React.createElement("details", { className: "rh-callout", "data-legacy-artifact-repair": "true", style: { marginTop: "9px", borderRadius: "10px", border: "1px solid #fcd34d", background: "#fffbeb" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", boxSizing: "border-box", display: "flex", alignItems: "center", padding: "9px 10px", fontSize: "12px", fontWeight: 900, color: "#92400e" } }, legacyArtifacts.length, " ", _alloE2T("research_hub.ui.legacy_tool_artifact_s_need_context", "legacy tool artifact(s) need context")), /* @__PURE__ */ React.createElement("div", { style: { padding: "0 10px 10px", display: "grid", gap: "8px" } }, legacyArtifacts.map(function(artifact) {
              var draft = legacyDrafts[artifact.id] || "";
              return /* @__PURE__ */ React.createElement("div", { key: artifact.id, className: "rh-subcard", style: { padding: "8px", borderRadius: "8px", background: "#fff", border: "1px solid #fde68a" } }, /* @__PURE__ */ React.createElement("strong", { style: { fontSize: "12px", color: "#78350f" } }, artifact.title || artifact.sourceToolName || _alloE2T("research_hub.ui.legacy_artifact", "Legacy artifact")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "3px", fontSize: "12px", color: "#92400e" } }, _alloE2T("research_hub.ui.original_contract_version_license_or_receipt", "Original contract, version, license, or receipt data was not recorded. Do not reconstruct it from memory.")), artifact.legacyContextNote ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: "5px", fontSize: "12px", color: "#475569" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.learner_added_context", "Learner-added context:")), " ", artifact.legacyContextNote) : /* @__PURE__ */ React.createElement("div", { style: { marginTop: "6px" } }, /* @__PURE__ */ React.createElement("textarea", { "aria-label": _alloE2T("research_hub.ui.context_for", "Context for") + " " + (artifact.title || _alloE2T("research_hub.ui.legacy_artifact_2", "legacy artifact")), value: draft, onChange: function(e) {
                var value = e.target.value.slice(0, 2e3);
                setLegacyDrafts(function(prev) {
                  return Object.assign({}, prev, { [artifact.id]: value });
                });
              }, rows: 2, maxLength: 2e3, placeholder: _alloE2T("research_hub.ui.what_do_you_know_about_how", "What do you know about how you used this output? Leave unknown original metadata unknown."), style: { width: "100%", boxSizing: "border-box", padding: "6px", borderRadius: "6px", border: "1px solid #d6d3d1", fontSize: "12px", fontFamily: "inherit" } }), /* @__PURE__ */ React.createElement("button", { type: "button", disabled: draft.trim().length < 12, onClick: function() {
                saveLegacyArtifactContext(artifact.id);
              }, style: { marginTop: "5px", minHeight: "44px", padding: "8px 12px", borderRadius: "7px", border: 0, background: draft.trim().length >= 12 ? "#b45309" : "#e2e8f0", color: draft.trim().length >= 12 ? "#fff" : "#334155", fontWeight: 800, fontSize: "12px" } }, _alloE2T("research_hub.ui.save_learner_context", "Save learner context"))));
            }))), "                ", /* @__PURE__ */ React.createElement("section", { className: "rh-callout", "data-portfolio-import-recovery": "true", "data-help-key": "research_hub_import_recovery", "aria-labelledby": "portfolio-import-title", style: { marginTop: "12px", padding: "12px", borderRadius: "12px", border: "1px solid #bfdbfe", background: "#eff6ff" } }, /* @__PURE__ */ React.createElement("h3", { id: "portfolio-import-title", style: { margin: 0, fontSize: "14px", color: "#1e3a8a" } }, _alloE2T("research_hub.ui.import_and_recovery", "Import and recovery")), /* @__PURE__ */ React.createElement("p", { style: { margin: "5px 0 10px", fontSize: "13px", lineHeight: 1.5, color: "#475569" } }, _alloE2T("research_hub.ui.import_an_alloflow_portfolio_or_validated", "Import an AlloFlow portfolio or validated interoperability bundle. Nothing changes until you review the summary and choose merge or replace.")), /* @__PURE__ */ React.createElement("input", { ref: importInputRef, type: "file", accept: "application/json,.json,.jsonld", onChange: handlePortfolioFile, "aria-label": _alloE2T("research_hub.ui.choose_an_alloflow_portfolio_json_file", "Choose an AlloFlow portfolio JSON file"), style: { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" } }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: function() {
              if (importInputRef.current) importInputRef.current.click();
            }, style: { minHeight: "44px", padding: "8px 12px", borderRadius: "8px", border: 0, background: "#1d4ed8", color: "#fff", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.choose_portfolio_to_import", "Choose portfolio to import")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", disabled: !recoveryAvailable, onClick: restoreRecoveryPortfolio, style: { minHeight: "44px", padding: "8px 12px", borderRadius: "8px", border: "1px solid #64748b", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 900, opacity: recoveryAvailable ? 1 : 0.55 } }, _alloE2T("research_hub.ui.restore_recovery_snapshot", "Restore recovery snapshot"))), mediaStatus === "missing" && /* @__PURE__ */ React.createElement("div", { role: "alert", style: { marginTop: "8px", color: "#991b1b", fontSize: "13px", fontWeight: 800 } }, _alloE2T("research_hub.ui.some_detached_media_could_not_be", "Some detached media could not be restored. Textual portfolio records remain available.")), mediaStatus === "hydrated" && /* @__PURE__ */ React.createElement("div", { role: "status", style: { marginTop: "8px", color: "#166534", fontSize: "12px" } }, _alloE2T("research_hub.ui.large_media_restored_from_protected_browser", "Large media restored from protected browser storage.")), importPreview && /* @__PURE__ */ React.createElement("div", { className: "rh-subcard", role: importPreview.ok ? "status" : "alert", "data-import-preview": "true", style: { marginTop: "10px", padding: "10px", borderRadius: "8px", background: importPreview.ok ? "#fff" : "#fef2f2", border: "1px solid " + (importPreview.ok ? "#93c5fd" : "#fca5a5"), fontSize: "13px", lineHeight: 1.5 } }, importPreview.ok ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.ready_to_import", "Ready to import:"), " ", importPreview.fileName || "portfolio"), /* @__PURE__ */ React.createElement("div", null, importPreview.summary.question || _alloE2T("research_hub.ui.untitled_inquiry", "Untitled inquiry"), " \xB7 ", importPreview.summary.claims, " ", _alloE2T("research_hub.ui.claim_s", "claim(s) \xB7"), " ", importPreview.summary.evidence, " ", _alloE2T("research_hub.ui.evidence_record_s", "evidence record(s) \xB7"), " ", importPreview.summary.revisions, " ", _alloE2T("research_hub.ui.revision_s", "revision(s)")), importDiff && /* @__PURE__ */ React.createElement("div", { "data-import-diff": "true", style: { marginTop: "6px", padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", fontSize: "12px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "6px" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.import_diff_current", "Current portfolio:")), " ", importDiff.curClaims, " ", _alloE2T("research_hub.ui.claim_s", "claim(s) \xB7"), " ", importDiff.curEvidence, " ", _alloE2T("research_hub.ui.evidence_record_s", "evidence record(s) \xB7"), " ", importDiff.curRevisions, " ", _alloE2T("research_hub.ui.revision_s", "revision(s)")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.import_diff_merge_adds", "Merge adds:")), " ", "+" + importDiff.addClaims, " ", _alloE2T("research_hub.ui.claim_s", "claim(s) \xB7"), " ", "+" + importDiff.addEvidence, " ", _alloE2T("research_hub.ui.evidence_record_s", "evidence record(s) \xB7"), " ", "+" + importDiff.addRevisions, " ", _alloE2T("research_hub.ui.revision_s", "revision(s)"))), /* @__PURE__ */ React.createElement("p", { style: { margin: "6px 0" } }, _alloE2T("research_hub.ui.merge_keeps_current_records_and_adds", "Merge keeps current records and adds new unique records. Replace uses the imported portfolio. Both choices save the current portfolio as a recovery snapshot first.")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: function() {
              applyPortfolioImport("merge");
            }, style: { minHeight: "44px", padding: "8px 12px", border: 0, borderRadius: "8px", background: "#166534", color: "#fff", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.merge_portfolios", "Merge portfolios")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              applyPortfolioImport("replace");
            }, style: { minHeight: "44px", padding: "8px 12px", border: "1px solid #b91c1c", borderRadius: "8px", background: "#fff", color: "#b91c1c", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.replace_after_backup", "Replace after backup")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              setImportPreview(null);
            }, style: { minHeight: "44px", padding: "8px 12px", border: "1px solid #64748b", borderRadius: "8px", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.cancel", "Cancel")))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.import_blocked", "Import blocked")), /* @__PURE__ */ React.createElement("ul", { style: { margin: "5px 0 0", paddingInlineStart: "20px" } }, (importPreview.errors || []).map(function(error, index) {
              return /* @__PURE__ */ React.createElement("li", { key: index }, error);
            })), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: function() {
              setImportPreview(null);
            }, style: { marginTop: "8px", minHeight: "44px", padding: "8px 12px", border: "1px solid #64748b", borderRadius: "8px", background: "#fff", color: "#334155", fontSize: "12px", fontWeight: 900 } }, _alloE2T("research_hub.ui.dismiss", "Dismiss"))))), "                ", /* @__PURE__ */ React.createElement("details", { className: "rh-callout", "data-inquiry-evidence-audit": "true", open: auditOpen, onToggle: function(e) {
              setAuditOpen(!!(e && e.currentTarget && e.currentTarget.open));
            }, style: { marginTop: "12px", borderRadius: "12px", border: "1px solid " + (inquiryAudit.status === "ready" ? "#86efac" : inquiryAudit.status === "action_needed" ? "#fca5a5" : "#fcd34d"), background: inquiryAudit.status === "ready" ? "#f0fdf4" : inquiryAudit.status === "action_needed" ? "#fef2f2" : "#fffbeb" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", boxSizing: "border-box", padding: "10px 12px", fontSize: "12px", fontWeight: 900, color: "#334155" } }, _alloE2T("research_hub.ui.argument_evidence_audit", "Argument & evidence audit:"), " ", inquiryAudit.status === "ready" ? _alloE2T("research_hub.ui.audit_ready", "ready") : inquiryAudit.counts.action + (" " + _alloE2T("research_hub.ui.action_2", "action /") + " ") + inquiryAudit.counts.review + (" " + _alloE2T("research_hub.ui.review_label", "review"))), /* @__PURE__ */ React.createElement("div", { style: { padding: "0 12px 12px", fontSize: "12px", color: "#475569" } }, inquiryAudit.issues.length ? /* @__PURE__ */ React.createElement("ul", { style: { margin: 0, paddingInlineStart: "18px", display: "grid", gap: "4px" } }, inquiryAudit.issues.map(function(issue) {
              return /* @__PURE__ */ React.createElement("li", { key: issue.code }, /* @__PURE__ */ React.createElement("strong", null, issue.severity === "action" ? _alloE2T("research_hub.ui.address", "Address:") : _alloE2T("research_hub.ui.review_2", "Review:")), " ", issue.message);
            })) : /* @__PURE__ */ React.createElement("span", null, _alloE2T("research_hub.ui.no_unsupported_claims_unvetted_linked_source", "No unsupported claims, unvetted linked sources, missing counterinterpretations, uninterpreted tool outputs, or incomplete reproducibility receipts were detected.")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "7px", fontStyle: "italic" } }, _alloE2T("research_hub.ui.this_is_a_reasoning_check_not", "This is a reasoning check, not an automatic grade. The portfolio export includes the audit and integration-health receipt.")))), /* @__PURE__ */ React.createElement(EvidenceGraphView, { graph: evidenceGraph, devLevel: journal.devLevel, citationCount: cslCitations.length, onSaveRelationship: saveEvidenceRelationship, onRemoveRelationship: removeEvidenceRelationship, onDownloadGraph: downloadEvidenceGraph, onDownloadAnnotations: downloadWebAnnotations, onDownloadCitations: downloadCslCitations, onDownloadRoCrate: downloadRoCrate, onDownloadBundle: downloadInteroperabilityBundle, onDownloadHtml: downloadPortfolioHtml }), /* @__PURE__ */ React.createElement("details", { className: "rh-card", "data-research-citations-preview": "true", style: { marginTop: "12px", borderRadius: "12px", border: "1px solid #cbd5e1", background: "#ffffff" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", boxSizing: "border-box", padding: "10px 12px", fontSize: "13px", fontWeight: 900, color: "#1e293b", background: "linear-gradient(90deg,#f8fafc,#eff6ff)" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4DA} "), _alloE2T("research_hub.ui.citations_preview_title", "References & citation completeness"), " \xB7 ", cslCitations.length), /* @__PURE__ */ React.createElement("div", { style: { padding: "10px 12px 12px", fontSize: "12px", color: "#334155", display: "grid", gap: "8px" } }, cslCitations.length ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("ol", { style: { margin: 0, paddingInlineStart: "20px", display: "grid", gap: "8px" } }, cslCitations.map(function(entry, idx) {
              var fmt = formatCslReference(entry);
              return /* @__PURE__ */ React.createElement("li", { key: entry.id || idx, className: "rh-subcard", style: { padding: "8px 10px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#f8fafc", lineHeight: 1.5 } }, /* @__PURE__ */ React.createElement("div", null, fmt.text), fmt.missing.length > 0 && /* @__PURE__ */ React.createElement("div", { style: { marginTop: "4px", color: "#92400e", fontWeight: 700 } }, _alloE2T("research_hub.ui.citation_missing_fields", "Missing details to strengthen attribution: {fields}", { fields: fmt.missing.join(", ") })));
            })), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: copyBibliography, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "8px", border: "1px solid #0369a1", background: "#fff", color: "#0369a1", fontWeight: 800, fontSize: "12px", cursor: "pointer" } }, _alloE2T("research_hub.ui.copy_bibliography", "Copy bibliography")), bibCopyStatus && /* @__PURE__ */ React.createElement("span", { role: "status", "aria-live": "polite", style: { fontSize: "12px", color: "#047857", fontWeight: 700 } }, bibCopyStatus))) : /* @__PURE__ */ React.createElement("div", { style: { color: "#475569" } }, _alloE2T("research_hub.ui.citations_empty", "Log sources or approve tool captures to preview formatted references and check bibliographic completeness.")))), /* @__PURE__ */ React.createElement("details", { className: "rh-card", "data-research-ethics-check": "true", style: { marginTop: "12px", borderRadius: "12px", border: "1px solid #c7d2fe", background: "#ffffff" } }, /* @__PURE__ */ React.createElement("summary", { style: { cursor: "pointer", minHeight: "44px", boxSizing: "border-box", padding: "10px 12px", fontSize: "13px", fontWeight: 900, color: "#1e293b", background: "linear-gradient(90deg,#f8fafc,#f5f3ff)" } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F9ED} "), _alloE2T("research_hub.ui.ethics_self_check_title", "Research ethics & integrity self-check")), /* @__PURE__ */ React.createElement("div", { style: { padding: "10px 12px 12px", fontSize: "12px", color: "#334155", display: "grid", gap: "8px" } }, /* @__PURE__ */ React.createElement("p", { style: { margin: 0, color: "#475569", lineHeight: 1.5 } }, bt(_alloE2T("research_hub.ui.ethics_self_check_intro", "A non-punitive reflection guide tailored to your reading band. Use it to spot next steps before sharing or presenting your work."))), /* @__PURE__ */ React.createElement("ul", { style: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "6px" } }, ethicsChecks.map(function(item) {
              var badgeBg = item.status === "checked" ? "#dcfce7" : item.status === "review" ? "#fef3c7" : "#f1f5f9";
              var badgeFg = item.status === "checked" ? "#166534" : item.status === "review" ? "#92400e" : "#475569";
              var badgeTxt = item.status === "checked" ? _alloE2T("research_hub.ui.ethics_status_done", "Evident") : item.status === "review" ? _alloE2T("research_hub.ui.ethics_status_review", "Worth checking") : _alloE2T("research_hub.ui.ethics_status_open", "Upcoming");
              return /* @__PURE__ */ React.createElement("li", { key: item.id, className: "rh-subcard", style: { padding: "8px 10px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", flexDirection: "column", gap: "3px" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("strong", { style: { color: "#0f172a" } }, item.label), /* @__PURE__ */ React.createElement("span", { className: "rh-callout", style: { padding: "2px 8px", borderRadius: "999px", background: badgeBg, color: badgeFg, fontSize: "12px", fontWeight: 800 } }, badgeTxt)), /* @__PURE__ */ React.createElement("span", { style: { color: "#475569", lineHeight: 1.45 } }, item.detail));
            })))), integrationHealth.total > 0 && /* @__PURE__ */ React.createElement("div", { className: "rh-subcard", "data-integration-health-summary": "true", style: { marginTop: "8px", padding: "8px 10px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #cbd5e1", fontSize: "12px", color: "#475569" } }, /* @__PURE__ */ React.createElement("strong", null, _alloE2T("research_hub.ui.tool_integration_health", "Tool integration health:")), " ", integrationHealth.healthy, " ", _alloE2T("research_hub.ui.healthy", "healthy \xB7"), " ", integrationHealth.needsReview, " ", _alloE2T("research_hub.ui.review_3", "review \xB7"), " ", integrationHealth.actionNeeded, " ", _alloE2T("research_hub.ui.action_needed", "action needed.")), /* @__PURE__ */ React.createElement("div", { style: { marginTop: "12px", display: "flex", justifyContent: "flex-end", gap: "8px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: downloadToolArtifactArchive, disabled: !(journal.capturedArtifacts || []).length, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "10px", background: "#fff", border: "1px solid #0d9488", color: "#0f766e", fontWeight: 800, fontSize: "12px", cursor: (journal.capturedArtifacts || []).length ? "pointer" : "not-allowed" } }, _alloE2T("research_hub.ui.download_artifact_archive", "Download artifact archive")), artifactArchiveReady && /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", "data-remove-downloaded-artifacts": "true", onClick: removeDownloadedToolArtifacts, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "10px", background: "#fff7ed", border: "1px solid #ea580c", color: "#9a3412", fontWeight: 900, fontSize: "12px", cursor: "pointer" } }, _alloE2T("research_hub.ui.remove_downloaded_artifacts_from_this_device", "Remove downloaded artifacts from this device")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", "data-download-markdown-portfolio": "true", onClick: downloadPortfolioMarkdown, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "10px", background: "#fff", border: "1px solid #6366f1", color: "#3730a3", fontWeight: 800, fontSize: "12px", cursor: "pointer" } }, _alloE2T("research_hub.ui.download_markdown_summary", "Download Markdown summary (.md)")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: downloadInquiryPortfolio, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "10px", background: "#fff", border: "1px solid #818cf8", color: "#4338ca", fontWeight: 800, fontSize: "12px", cursor: "pointer" } }, _alloE2T("research_hub.ui.download_portfolio_provenance", "Download portfolio + provenance")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", onClick: requestClearJournal, style: { minHeight: "44px", padding: "7px 12px", borderRadius: "10px", background: "#fff", border: "1px solid #fca5a5", color: "#b91c1c", fontWeight: 800, fontSize: "12px", cursor: "pointer" } }, t("research_hub.journal_reset") || "Reset this inquiry"))))),
            /* @__PURE__ */ React.createElement("div", { style: {
              padding: "12px 22px",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              flexWrap: "wrap",
              fontSize: "12px",
              color: "#475569"
            } }, /* @__PURE__ */ React.createElement("span", null, bt(t("research_hub.footer_persistence_note") || "Your Inquiry Portfolio is saved on this device. Switching codenames mid-investigation will show prior work \u2014 clear the inquiry above to start fresh.")), /* @__PURE__ */ React.createElement("span", { style: { fontStyle: "italic" } }, t("research_hub.footer_tier_note") || "Empirical \xB7 design \xB7 interpretive \xB7 qualitative \xB7 civic \xB7 creative inquiry.")),
            showResetConfirm && /* @__PURE__ */ React.createElement("div", { role: "presentation", style: { position: "fixed", inset: 0, zIndex: 310, background: "rgba(15,23,42,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" } }, /* @__PURE__ */ React.createElement(
              "div",
              {
                ref: resetDialogRef,
                tabIndex: -1,
                role: "alertdialog",
                "aria-modal": "true",
                "aria-labelledby": "research-hub-reset-title",
                "aria-describedby": "research-hub-reset-description",
                "data-reading-theme": readingTheme && readingTheme !== "default" ? readingTheme : void 0,
                onClick: function(event) {
                  event.stopPropagation();
                },
                onKeyDown: function(event) {
                  if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
                  event.stopPropagation();
                  if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229) return;
                  if (event.key === "Escape") {
                    if (event.ctrlKey || event.metaKey || event.altKey) return;
                    event.preventDefault();
                    closeResetDialog();
                    return;
                  }
                  if (event.key !== "Tab") return;
                  var focusable = Array.from(event.currentTarget.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(function(el) {
                    if (el.disabled || el.hidden || el.getAttribute("aria-hidden") === "true" || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
                    var d = el.closest("details:not([open])");
                    return !d || el.tagName === "SUMMARY" && el.parentElement === d;
                  });
                  if (!focusable.length) {
                    event.preventDefault();
                    return;
                  }
                  var first = focusable[0], last = focusable[focusable.length - 1];
                  if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                  } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                  }
                },
                style: { width: "100%", maxWidth: "440px", background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 25px 60px rgba(0,0,0,0.35)" }
              },
              /* @__PURE__ */ React.createElement("h3", { id: "research-hub-reset-title", style: { margin: 0, color: "#7f1d1d", fontSize: "18px" } }, t("research_hub.reset_title") || "Reset this inquiry?"),
              /* @__PURE__ */ React.createElement("p", { id: "research-hub-reset-description", style: { margin: "12px 0 0", color: "#334155", lineHeight: 1.55 } }, t("research_hub.confirm_reset") || "All portfolio artifacts, sources, voice notes, method episodes, models, and AI history will be cleared. This cannot be undone."),
              /* @__PURE__ */ React.createElement("div", { style: { marginTop: "24px", display: "flex", justifyContent: "flex-end", gap: "12px", flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "rh-btn-sec", "data-safe-default": "true", onClick: closeResetDialog, style: { minHeight: "44px", padding: "8px 16px", borderRadius: "8px", border: "1px solid #94a3b8", background: "#fff", color: "#334155", fontWeight: 700 } }, t("common.cancel") || "Cancel"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: confirmClearJournal, style: { minHeight: "44px", padding: "8px 16px", borderRadius: "8px", border: 0, background: "#b91c1c", color: "#fff", fontWeight: 700 } }, t("research_hub.journal_reset") || "Reset this inquiry"))
            ))
          )
        );
      }
      function EducatorViewShell(props) {
        var t = props.t;
        var journal = props.journal;
        var onExit = props.onExit;
        var educatorView = props.educatorView;
        var ctx = {
          t,
          journal,
          primitives: props.primitives || {},
          constants: props.constants || {},
          onExit
        };
        if (educatorView && typeof educatorView.render === "function") {
          try {
            return educatorView.render(ctx);
          } catch (e) {
            console.error("[ResearchHub] Educator view render error", e);
            return /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "alert", style: {
              padding: "14px",
              borderRadius: "12px",
              background: "#fef2f2",
              border: "1px solid #fca5a5",
              color: "#7f1d1d",
              fontSize: "12px"
            } }, t("research_hub.educator_view_error") || "The educator dashboard failed to render. Toggling back to student view.", /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onExit, style: {
              marginInlineStart: "8px",
              minHeight: "44px",
              padding: "6px 10px",
              textDecoration: "underline",
              background: "transparent",
              border: "none",
              color: "#7f1d1d",
              cursor: "pointer"
            } }, t("research_hub.educator_view_back") || "Exit educator view"));
          }
        }
        return /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "status", style: {
          padding: "14px",
          borderRadius: "12px",
          background: "#fffbeb",
          border: "1px solid #fcd34d",
          color: "#92400e",
          fontSize: "12px"
        } }, t("research_hub.educator_view_missing") || "No educator view registered yet. Load research_hub_educator_module.js to enable.");
      }
      function ActiveLaneView(props) {
        var t = props.t;
        var lane = props.lane;
        var journal = props.journal;
        var setJournal = props.setJournal;
        var ask = props.ask;
        var onBack = props.onBack;
        var deps = props.deps || {};
        var ctx = {
          t,
          lane,
          journal,
          setJournal,
          ask,
          addToast: deps.addToast,
          primitives: {
            SuggestionBadge,
            ExemplarPair,
            VoiceNoteBlock,
            CostMeter,
            aiScalarText
          },
          constants: {
            MAX_AI_CALLS_PER_SESSION,
            ANSWER_HARD_CAP,
            VOICE_NOTE_MAX_SECONDS
          },
          onExitLane: onBack
        };
        if (lane && typeof lane.render === "function") {
          try {
            return lane.render(ctx);
          } catch (e) {
            console.error("[ResearchHub] Lane render error in", lane.id, e);
            return /* @__PURE__ */ React.createElement("div", { className: "rh-callout", role: "alert", "data-help-key": "research_hub_lane_error", style: {
              padding: "14px",
              borderRadius: "12px",
              background: "#fef2f2",
              border: "1px solid #fca5a5",
              color: "#7f1d1d",
              fontSize: "12px"
            } }, t("research_hub.lane_render_error") || "The selected lane failed to render. Going back to the lane selector.", /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "research_hub_back_to_lanes", onClick: onBack, style: { marginInlineStart: "8px", minHeight: "44px", padding: "6px 10px", textDecoration: "underline", background: "transparent", border: "none", color: "#7f1d1d", cursor: "pointer" } }, t("research_hub.back_to_lanes") || "Choose a different lane"));
          }
        }
        return /* @__PURE__ */ React.createElement(PlaceholderLaneView, { t, lane, onBack });
      }
      window.buildResearchHubAlloSheetEnvelope = buildResearchHubAlloSheetEnvelope;
      window.AlloModules = window.AlloModules || {};
      window.AlloModules.ResearchHub = ResearchHub;
      window.AlloModules.ResearchHub.__tier = 4;
      if (window.ResearchHub) {
        window.ResearchHub.primitives = {
          SuggestionBadge,
          ExemplarPair,
          VoiceNoteBlock,
          CostMeter,
          DevLevelSelector
        };
        window.ResearchHub.constants = {
          STORAGE_KEY,
          RECOVERY_STORAGE_KEY,
          CAPTURE_INBOX_KEY,
          TOOL_INTEGRATION_CONTRACT_VERSION,
          MAX_CAPTURE_INBOX_ITEMS,
          MAX_CAPTURES_PER_TOOL_PER_MINUTE,
          RESEARCH_STORAGE_SOFT_LIMIT_BYTES,
          MAX_PORTFOLIO_IMPORT_BYTES,
          MEDIA_INLINE_THRESHOLD_BYTES,
          MAX_AI_CALLS_PER_SESSION,
          VOICE_NOTE_MAX_SECONDS,
          DEV_LEVELS
        };
        window.ResearchHub.helpers = {
          isPlausibleProse,
          hasNonLatinScript,
          isCjkOrNoSpaceScript,
          normalizeForCompare,
          tokenJaccard,
          MECHANISM_VERBS,
          PERSPECTIVE_MARKERS_RE,
          SHARED_STOP_WORDS,
          matchMethodPackForQuestion,
          normalizeResearchCapture,
          queueResearchCapture,
          registerCaptureSanitizer,
          enforceCapturePrivacy,
          captureFingerprint,
          researchStorageHealth,
          validateToolIntegrationContract,
          normalizeReproducibilityReceipt,
          assessResearchArtifactIntegration,
          summarizeIntegrationHealth,
          buildInquiryAudit,
          buildResearchHubAlloSheetEnvelope,
          buildEvidenceGraph,
          buildW3CWebAnnotations,
          buildCslJson,
          formatCslReference,
          buildInquiryPortfolioMarkdown,
          buildEthicsSelfCheck,
          buildRoCrate,
          buildInteroperabilityBundle,
          validateEvidenceGraph,
          validateInteroperabilityBundle,
          importPortableBundle,
          parsePortfolioImport,
          mergeImportedJournal,
          writeRecoverySnapshot,
          readRecoverySnapshot,
          extractLargeResearchMedia,
          hydrateResearchMedia,
          stampNewInquiryArtifacts,
          applyMethodPackSelection,
          makeAskResearchCoach
        };
      }
      console.log("[CDN] ResearchHub loaded (Tier 4)");
    })();
  }
});
require_tmp_research_hub_entry();
