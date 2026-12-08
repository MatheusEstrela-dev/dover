Ok
2025-11-09T16:48:43.1189836
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 387, in \_select_server
Ok
2025-11-09T16:48:43.1189868
servers = self.select_servers(
Ok
2025-11-09T16:48:43.1189898
^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T16:48:43.1189927
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 294, in select_servers
Ok
2025-11-09T16:48:43.1189959
server_descriptions = self.\_select_servers_loop(
Ok
2025-11-09T16:48:43.1189988
^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T16:48:43.1190018
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 344, in \_select_servers_loop
Warning
2025-11-09T16:48:43.1190049
raise ServerSelectionTimeoutError(
Warning
2025-11-09T16:48:43.119008
pymongo.errors.ServerSelectionTimeoutError: localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms), Timeout: 30s, Topology Description: <TopologyDescription id: 6910c5ccced3d6e0a6112960, topology_type: Unknown, servers: [<ServerDescription ('localhost', 27017) server_type: Unknown, rtt: None, error=AutoReconnect('localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms)')>]>
Ok
2025-11-09T16:48:43.119013
Ok
2025-11-09T16:48:43.1190158
ERROR: Application startup failed. Exiting.
Ok
2025-11-09T16:48:43.1190158
Ok
2025-11-09T17:03:17.4206115
INFO: Started server process [1]
Ok
2025-11-09T17:03:17.4401782
🏠 Conectando ao MongoDB local...
Ok
2025-11-09T17:03:17.4402797
INFO: Waiting for application startup.
Warning
2025-11-09T17:03:47.7036294
❌ Erro ao conectar ao MongoDB: localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms), Timeout: 30s, Topology Description: <TopologyDescription id: 6910c9557a30f4beb2a1b357, topology_type: Unknown, servers: [<ServerDescription ('localhost', 27017) server_type: Unknown, rtt: None, error=AutoReconnect('localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms)')>]>
Ok
2025-11-09T17:03:47.7036848
🔍 Tipo de database: local
Ok
2025-11-09T17:03:47.7036892
🔍 Connection string configurada: Não
Ok
2025-11-09T17:03:47.7145265
ERROR: Traceback (most recent call last):
Ok
2025-11-09T17:03:47.714544
File "/usr/local/lib/python3.12/site-packages/starlette/routing.py", line 694, in lifespan
Ok
2025-11-09T17:03:47.7145478
async with self.lifespan_context(app) as maybe_state:
Ok
2025-11-09T17:03:47.7145507
^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.714554
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.714566
return await anext(self.gen)
Ok
2025-11-09T17:03:47.714569
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7145719
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7145747
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7145776
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7145802
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.714583
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7145856
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7145883
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.714591
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7145936
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7145963
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7145989
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7146015
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.714604
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7146067
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7146093
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146119
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7146146
return await anext(self.gen)
Ok
2025-11-09T17:03:47.714631
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146339
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7146367
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7146393
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146419
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7146445
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7146471
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146528
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7146555
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7146582
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146608
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7146635
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7146671
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146698
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7146726
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.7146752
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146778
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7146806
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7146831
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146857
File "/usr/local/lib/python3.12/site-packages/fastapi/routing.py", line 211, in merged_lifespan
Ok
2025-11-09T17:03:47.7146884
async with original_context(app) as maybe_original_state:
Ok
2025-11-09T17:03:47.714691
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7146936
File "/usr/local/lib/python3.12/contextlib.py", line 210, in **aenter**
Ok
2025-11-09T17:03:47.7146963
return await anext(self.gen)
Ok
2025-11-09T17:03:47.7146989
^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147014
File "/app/app/main.py", line 22, in lifespan
Ok
2025-11-09T17:03:47.7147041
await connect_to_mongo()
Ok
2025-11-09T17:03:47.7147067
File "/app/app/database.py", line 47, in connect_to_mongo
Ok
2025-11-09T17:03:47.7147094
await db.client.admin.command('ping')
Ok
2025-11-09T17:03:47.714712
File "/usr/local/lib/python3.12/concurrent/futures/thread.py", line 59, in run
Ok
2025-11-09T17:03:47.7147146
result = self.fn(*self.args, \*\*self.kwargs)
Ok
2025-11-09T17:03:47.7147172
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147198
File "/usr/local/lib/python3.12/site-packages/pymongo/\_csot.py", line 125, in csot_wrapper
Ok
2025-11-09T17:03:47.7147263
return func(self, *args, \*\*kwargs)
Ok
2025-11-09T17:03:47.7147291
^^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147317
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/database.py", line 931, in command
Ok
2025-11-09T17:03:47.7147344
with self.\_client.\_conn_for_reads(read_preference, session, operation=command_name) as (
Ok
2025-11-09T17:03:47.7147372
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147399
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/mongo_client.py", line 1885, in \_conn_for_reads
Ok
2025-11-09T17:03:47.7147427
server = self.\_select_server(read_preference, session, operation)
Ok
2025-11-09T17:03:47.7147455
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147481
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/mongo_client.py", line 1833, in \_select_server
Ok
2025-11-09T17:03:47.7147508
server = topology.select_server(
Ok
2025-11-09T17:03:47.7147534
^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147563
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 409, in select_server
Ok
2025-11-09T17:03:47.7147591
server = self.\_select_server(
Ok
2025-11-09T17:03:47.7147617
^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147643
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 387, in \_select_server
Ok
2025-11-09T17:03:47.7147671
servers = self.select_servers(
Ok
2025-11-09T17:03:47.7147697
^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147723
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 294, in select_servers
Ok
2025-11-09T17:03:47.714775
server_descriptions = self.\_select_servers_loop(
Ok
2025-11-09T17:03:47.7147776
^^^^^^^^^^^^^^^^^^^^^^^^^^
Ok
2025-11-09T17:03:47.7147802
File "/usr/local/lib/python3.12/site-packages/pymongo/synchronous/topology.py", line 344, in \_select_servers_loop
Warning
2025-11-09T17:03:47.714783
raise ServerSelectionTimeoutError(
Warning
2025-11-09T17:03:47.7147867
pymongo.errors.ServerSelectionTimeoutError: localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms), Timeout: 30s, Topology Description: <TopologyDescription id: 6910c9557a30f4beb2a1b357, topology_type: Unknown, servers: [<ServerDescription ('localhost', 27017) server_type: Unknown, rtt: None, error=AutoReconnect('localhost:27017: [Errno 111] Connection refused (configured timeouts: socketTimeoutMS: 20000.0ms, connectTimeoutMS: 20000.0ms)')>]>
Ok
2025-11-09T17:03:47.7147912
Ok
2025-11-09T17:03:47.7147937
ERROR: Application startup failed. Exiting.
Ok
2025-11-09T17:03:47.7147937
