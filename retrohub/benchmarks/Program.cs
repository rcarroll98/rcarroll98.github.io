using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text.Json;
using RetroHub.Sync;
var rows = new List<object>(); int checksum = 0;
foreach (int n in new[] { 100, 1000, 10000 }) {
 Func<int,int[]> bounded = i => CoverFlowWindow.Indices(n, i % n, true, 6);
 Func<int,int[]> full = i => Enumerable.Range(0,n).ToArray();
 foreach (var entry in new[] { (Name:"bounded",Call:bounded,Iterations:100000), (Name:"all-indices",Call:full,Iterations:Math.Clamp(2000000/n,200,20000)) }) {
  for(int i=0;i<10000;i++){var a=entry.Call(i);checksum^=a[0];}
  var samples=new List<double>(); var allocations=new List<double>();
  for(int trial=0;trial<9;trial++) {
   GC.Collect();GC.WaitForPendingFinalizers();GC.Collect();
   long allocated=GC.GetAllocatedBytesForCurrentThread(); var timer=Stopwatch.StartNew();
   for(int i=0;i<entry.Iterations;i++){var a=entry.Call(i);checksum^=a[0];}
   timer.Stop(); samples.Add(timer.Elapsed.TotalNanoseconds/entry.Iterations);
   allocations.Add((GC.GetAllocatedBytesForCurrentThread()-allocated)/(double)entry.Iterations);
  }
  var sorted=samples.Order().ToArray();
  rows.Add(new{catalog=n,method=entry.Name,iterations=entry.Iterations,trials=9,median_ns=sorted[4],min_ns=sorted[0],max_ns=sorted[^1],allocated_bytes_per_operation=allocations.Order().ElementAt(4),samples_ns=samples});
 }
}
GC.KeepAlive(checksum);
Console.WriteLine(JsonSerializer.Serialize(new{measured_utc=DateTimeOffset.UtcNow,framework=RuntimeInformation.FrameworkDescription,architecture=RuntimeInformation.ProcessArchitecture.ToString(),os="Windows",cpu="AMD Ryzen 5 3600 6-Core",source_sha256=Convert.ToHexString(SHA256.HashData(File.ReadAllBytes("CoverFlowWindow.cs"))).ToLowerInvariant(),scope="Index-array construction only. No rendering, game, emulator FPS, startup, or input-latency measurement.",results=rows},new JsonSerializerOptions{WriteIndented=true}));
