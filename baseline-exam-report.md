# Baseline Placement Exam — Official Grade Report
- **Candidate:** Abderrahim (`keitasu`)
- **Date:** 2026-12-29
- **Duration:** 1h 59m (7,154s, closed-book)
- **Overall Score:** **73 / 280 (26.1%)** — Honest baseline with zero AI assistance.

---

## Domain Scoreboard & Calibrated Starting Radar (`quetes.json`)

| Domain | Raw Score | % | Starting Radar XP (`depart`) | Top Priority Takeaway |
| --- | --- | --- | --- | --- |
| **7. Git, Testing, Docker & Debugging** | 20.0 / 40 | **50.0%** | `110` (`Testing / DevOps`) | Strongest domain! Good Git/Docker/500 debugging intuition; Mockito is 0%. |
| **2. Spring Boot & REST** | 13.0 / 40 | **32.5%** | `65` (`Spring Boot` avg) | Great AOP proxy metaphor & request trace; missed `readOnly=true` bug, HTTP codes & singleton scope. |
| **6. Python, AI / RAG & CV Defense** | 11.5 / 40 | **28.8%** | `60` (`Career / Pitch`) | Urgent: passed on Interact Agency CV pipeline (`AI1`) & Python core; solid embedding intuition & AI pitch start. |
| **1. Java & OOP Fundamentals** | 9.0 / 40 | **22.5%** | *(merged into Spring Boot)* | **Calibration alert on `J3`:** marked High confidence with syntax bugs; inverted `==` vs `.equals()`. |
| **4. PostgreSQL, SQL & JPA** | 8.5 / 40 | **21.3%** | `45` (`JPA / SQL`) | Nailed `@ManyToOne` FK (`D2`: 8.5/10); 0 on writing `LEFT JOIN + COUNT`, N+1, indexes & ACID. |
| **5. Security, Auth & Web** | 8.5 / 40 | **21.3%** | `45` (`Security`) | Good practical CORS/SQLi intuition; missed BCrypt, JWT Base64 vs signature, Interceptor vs Guard. |
| **3. Angular, TypeScript & Frontend** | 2.5 / 40 | **6.3%** | `15` (`Angular`) | **Biggest retention gap:** forgot code you personally built in OptiCare (`onSubmit`, `onDelete`, RxJS, `patchValue`). |

---

## Key Calibration & Diagnostic Findings
1. **System intuition is real, retention is the bottleneck:** You genuinely reason through proxies, request flows, foreign keys, Docker, and `500` debugging. What dropped your score was **forgetting syntax and mechanics 2–3 weeks after building them** — exactly what spaced-repetition drills + Anki fix.
2. **Confidence blind spots to watch:**
   - **`J3` (Java `countNames`)** — marked **High** confidence, scored **2/10** (syntax errors + $O(n^2)$ loop). Fix: 15-min zero-AI Java syntax drill tomorrow.
   - **`A1` (`PatientForm.onSubmit`)** — marked **Med** confidence, missed the missing `return;` that triggers duplicate `POST` calls on every edit.
   - **`A4` (`patchValue` vs `setValue`)** — marked **Med** confidence, inverted what `patchValue` does.
3. **Biggest Career Landmine (`AI1`):** Your #1 CV experience (Interact Agency OCR + Gemini + `pgvector`) was marked **PASS**. Fixing this takes one focused 30-minute session this week and immediately protects every interview you land.

---

## Question-by-Question Answer Key & Gap Rules

### 1. Java & OOP (9 / 40)
- **J1 (1/10):** You inverted them. `==` compares **reference identity**; `.equals()` compares **value**. Equal objects MUST have the same `hashCode()` for `HashMap`/`HashSet` lookup.
- **J2 (5.5/10):** Good on interface contract + `final` field/method. Add: abstract class shares **fields/state + partial code**; `final class` cannot be subclassed.
- **J3 (2/10):** Clean $O(n)$ Java solution:
  ```java
  public Map<String, Integer> countNames(List<String> names) {
      Map<String, Integer> counts = new HashMap<>();
      if (names == null) return counts;
      for (String name : names) {
          if (name == null || name.isBlank()) continue;
          String key = name.trim().toLowerCase();
          counts.merge(key, 1, Integer::sum);
      }
      return counts;
  }
  ```
- **J4 (0.5/10):** Checked (`IOException`) = enforced at compile time; Unchecked (`RuntimeException`) = runtime. Never call `Optional.get()` without checking — use `.orElseThrow(() -> new PatientNotFoundException(id))`.

### 2. Spring Boot & REST (13 / 40)
- **S1 (4.5/10):** Great AOP proxy bodyguard metaphor! Missed Part 1: `savePatient()` inherits class-level `@Transactional(readOnly = true)` — add `@AppTx`.
- **S2 (6/10):** Clear layer trace! Add: Jackson deserializes JSON → DTO via `@RequestBody`; Mapper converts DTO → Entity; DTO + `@Valid` prevent over-posting and trigger automatic `400`.
- **S3 (1.5/10):** `(a) 201`, `(b) 400`, `(c) 404`, `(d) 409`, `(e) 401`, `(f) 403`.
- **S4 (1/10):** Constructor DI gives `private final` immutability + easy unit testing (`new PatientService(mockRepo)`). Default `@Service` scope is **Singleton** — mutable request fields leak data across concurrent users.

### 3. Angular & TypeScript (2.5 / 40)
- **A1 (0.5/10):** Missing `return;` inside `if (this.patientId !== null)` causes edits to fire BOTH `PUT` and `POST` (creating duplicate patients!).
- **A2 (0/10):** Deleted row stays visible until reload. Fix in `next`: `this.patients = this.patients.filter(p => p.id !== id);`.
- **A3 (0/10):** `http.get()` returns a cold Observable; `async` pipe auto-subscribes & unsubscribes; `switchMap` cancels stale in-flight search requests.
- **A4 (2/10):** Good on `snapshot` vs `paramMap`. `patchValue` = partial update, `setValue` = full form required. Use `number` for JSON IDs (JSON doesn't support `BigInt`).

### 4. PostgreSQL, SQL & JPA (8.5 / 40)
- **D1 (0/10):**
  ```sql
  SELECT p.full_name, COUNT(a.id) AS planned_count
  FROM patients p
  LEFT JOIN appointments a
    ON a.patient_id = p.id AND a.status = 'PLANNED'
  GROUP BY p.id, p.full_name;
  ```
- **D2 (8.5/10):** Spot on (`appointments` holds FKs; delete fails FK constraint; clinics usually soft-delete `active = false`).
- **D3 (0/10):** N+1 = 1 query for N parents + N lazy child queries. Fix with `JOIN FETCH` or `@EntityGraph`.
- **D4 (0/10):** Indexes speed reads ($O(\log N)$) at the cost of slower writes + disk space. ACID guarantees all-or-nothing multi-table writes (rollback on failure).

### 5. Security, Auth & Web (8.5 / 40)
- **SEC1 (0/10):** BCrypt = one-way + per-user random salt + deliberately slow. Login hashes input with stored salt and compares.
- **SEC2 (3/10):** Header.Payload.Signature — **Payload is Base64Url (readable by anyone!), NOT encrypted.** Signature blocks tampering.
- **SEC3 (0/10):** `HttpInterceptor` attaches `Authorization: Bearer <jwt>`; `RouteGuard` guards UI routes; backend Spring Security is the real enforcement wall.
- **SEC4 (5.5/10):** Good CORS & SQLi intuition. Add: CORS only applies in browsers (not `curl`/Postman); parameterized queries / JPA bind values safely instead of string concatenation.

### 6. Python, AI / RAG & CV Defense (11.5 / 40)
- **AI1 (0/10):** Priority Week 1 fix — script and drill your 90-second Interact Agency pipeline walkthrough + 2 failure modes (noisy OCR scans, bad chunk boundaries).
- **AI2 (5/10):** Good intuition on vectors + cosine similarity. Add: SQL beats vectors on exact structured filters (city, salary, date, counts) → hybrid search.
- **AI3 (0/10):** `list`/`tuple` = $O(n)$ lookup; `set`/`dict` = $O(1)$ hash lookup. Slow sync OCR/LLM in Flask blocks the worker thread → offload to async queue (Celery/Redis).
- **AI4 (6.5/10):** Strong foundation; anchor it to OptiCare + concrete debugging & test ownership.

### 7. Git, Testing, Docker & Debugging (20 / 40)
- **G1 (6.5/10):** Solid fork/branch reasoning. `git fetch` downloads without merging; `git pull` = `fetch` + `merge`.
- **G2 (0/10):** Mocking `PatientRepository` makes service tests fast, isolated, and deterministic (happy path + `Optional.empty()` → `PatientNotFoundException`).
- **G3 (6.5/10):** Good blueprint/instance + multi-container orchestration understanding.
- **G4 (7/10):** Strong troubleshooting! Put **Spring Boot root `Caused by:` stack trace** right after DevTools Network payload/headers.
