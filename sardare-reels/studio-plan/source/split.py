import re,sys
sys.path.insert(0,'.')
from script import CH
def sents(t):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[А-ЯЁӘҒҚҢӨҰҮҺІA-Z«])',t) if s.strip()]
if __name__=='__main__':
    for i,c in enumerate(CH):
        for j,s in enumerate(sents(c)): print(i,j,s[:90])
