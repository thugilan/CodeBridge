package com.codebridge.service;

import org.springframework.stereotype.Service;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.core.io.ClassPathResource;

@Service
public class ExecutionService {

    private static final int TIMEOUT_SECONDS = 10;

    public Map<String, Object> executeJava(String code) {
        String className = extractClassName(code, "Main");
        System.out.println("Executing Java: " + className);
        return executeInTempDir(code, className + ".java", dir -> {
            // Compile
            Process compile = new ProcessBuilder("javac", className + ".java")
                    .directory(dir.toFile())
                    .redirectErrorStream(true)
                    .start();

            String compileOutput = readStream(compile.getInputStream());
            boolean compiled = compile.waitFor(10, TimeUnit.SECONDS);

            if (!compiled || compile.exitValue() != 0) {
                return Map.of(
                        "output", "",
                        "error", "Compilation Error:\n" + compileOutput,
                        "executionTime", 0);
            }

            // Run
            long start = System.currentTimeMillis();
            Process run = new ProcessBuilder("java", "-cp", ".", className)
                    .directory(dir.toFile())
                    .redirectErrorStream(true)
                    .start();

            return captureProcess(run, start);
        });
    }

    public Map<String, Object> executePython(String code) {
        System.out.println("Executing Python...");
        return executeInTempDir(code, "script.py", dir -> {
            long start = System.currentTimeMillis();
            // Try 'python' then 'python3' if needed, but for now stick to 'python' as on
            // Windows
            Process run = new ProcessBuilder("python", "script.py")
                    .directory(dir.toFile())
                    .redirectErrorStream(true)
                    .start();
            return captureProcess(run, start);
        });
    }

    public Map<String, Object> executeJython(String code) {
        System.out.println("Executing Jython...");
        return executeInTempDir(code, "script.py", dir -> {
            try {
                Path jarPath = dir.resolve("jython-standalone-2.7.4.jar");
                try (InputStream is = new ClassPathResource("jython-standalone-2.7.4.jar").getInputStream()) {
                    Files.copy(is, jarPath, StandardCopyOption.REPLACE_EXISTING);
                } catch (Exception e) {
                    System.err.println("Jython Jar not found in resources!");
                }

                long start = System.currentTimeMillis();
                Process run = new ProcessBuilder("java", "-jar", "jython-standalone-2.7.4.jar", "script.py")
                        .directory(dir.toFile())
                        .redirectErrorStream(true)
                        .start();
                return captureProcess(run, start);

            } catch (Exception e) {
                return Map.of("output", "", "error", "Jython execution failed: " + e.getMessage(), "executionTime", 0);
            }
        });
    }

    private Map<String, Object> executeInTempDir(String code, String filename, ProcessRunner runner) {
        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("codebridge_");
            Path targetFile = tempDir.resolve(filename);
            Files.writeString(targetFile, code);
            return runner.run(tempDir);
        } catch (Exception e) {
            System.err.println("Execution Error: " + e.getMessage());
            return Map.of("output", "", "error", "Execution failed: " + e.getMessage(), "executionTime", 0);
        } finally {
            if (tempDir != null) {
                try {
                    deleteDirectory(tempDir.toFile());
                } catch (Exception ignored) {
                }
            }
        }
    }

    private Map<String, Object> captureProcess(Process run, long startTime) throws InterruptedException, IOException {
        String output = readStream(run.getInputStream());
        boolean finished = run.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        long executionTime = System.currentTimeMillis() - startTime;

        if (!finished) {
            run.destroyForcibly();
            return Map.of("output", "", "error", "Execution timed out after " + TIMEOUT_SECONDS + " seconds.",
                    "executionTime", executionTime);
        }

        int exitCode = run.exitValue();
        if (exitCode != 0) {
            return Map.of(
                    "output", "",
                    "error", "Runtime Error (Exit Code " + exitCode + "):\n" + output,
                    "executionTime", executionTime);
        }

        return Map.of(
                "output", output,
                "error", "",
                "executionTime", executionTime);
    }

    private String extractClassName(String code, String defaultName) {
        Matcher matcher = Pattern.compile("(?:public\\s+)?class\\s+([A-Za-z0-9_]+)").matcher(code);
        if (matcher.find()) {
            return matcher.group(1);
        }
        return defaultName;
    }

    private String readStream(InputStream is) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(is))) {
            String line;
            while ((line = br.readLine()) != null) {
                sb.append(line).append("\n");
            }
        }
        return sb.toString().trim();
    }

    private void deleteDirectory(File dir) {
        if (dir.isDirectory()) {
            File[] files = dir.listFiles();
            if (files != null) {
                for (File f : files)
                    deleteDirectory(f);
            }
        }
        dir.delete();
    }

    @FunctionalInterface
    interface ProcessRunner {
        Map<String, Object> run(Path dir) throws Exception;
    }
}
