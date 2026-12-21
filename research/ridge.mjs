import assert from 'node:assert/strict'

// Solve the small, positive definite ridge system via Cholesky factorization.
export function ridge(rows,target,fields,features){
  const n=fields.length
  const g=fields.map(()=>new Float64Array(n)),v=new Float64Array(n)
  let count=0
  for(const r of rows){
    if(r[target]===undefined)continue
    const x=features(r)
    assert.equal(x.length,n)
    for(let i=0;i<n;i++)if(x[i]!==0){
      v[i]+=x[i]*r[target]
      for(let j=0;j<=i;j++)g[i][j]+=x[i]*x[j]
    }
    count++
  }
  assert.ok(count>0)
  for(let i=0;i<n;i++){
    g[i][i]+=.001
    for(let j=0;j<=i;j++){
      let z=g[i][j]
      for(let k=0;k<j;k++)z-=g[i][k]*g[j][k]
      g[i][j]=i===j?Math.sqrt(z):z/g[j][j]
    }
    for(let j=0;j<i;j++)v[i]-=g[i][j]*v[j]
    v[i]/=g[i][i]
  }
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<n;j++)v[i]-=g[j][i]*v[j]
    v[i]/=g[i][i]
    assert.ok(Number.isFinite(v[i]))
  }
  return {fields,weights:[...v],count}
}
