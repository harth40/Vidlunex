const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(bytes){let crc=0xffffffff;for(const byte of bytes)crc=table[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0;}
export function zip(entries){
 const local=[],central=[];let offset=0;
 for(const [name,input]of entries){
  if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.startsWith('/')||name.split('/').includes('..'))throw new Error('Unsafe ZIP entry');
  const bytes=Buffer.isBuffer(input)?input:Buffer.from(input),filename=Buffer.from(name),checksum=crc32(bytes),header=Buffer.alloc(30),directory=Buffer.alloc(46);
  header.writeUInt32LE(0x04034b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);header.writeUInt16LE(((2026-1980)<<9)|(12<<5)|2,12);header.writeUInt32LE(checksum,14);header.writeUInt32LE(bytes.length,18);header.writeUInt32LE(bytes.length,22);header.writeUInt16LE(filename.length,26);
  directory.writeUInt32LE(0x02014b50,0);directory.writeUInt16LE(20,4);header.copy(directory,6,4,30);directory.writeUInt32LE(offset,42);
  local.push(header,filename,bytes);central.push(directory,filename);offset+=header.length+filename.length+bytes.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,directory,end]);
}
