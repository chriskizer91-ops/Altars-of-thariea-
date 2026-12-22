from e1 import *
from defs import *
ids=[i for i,m in ms.items() if m['group']in('core','interior') and i not in range(195,216)]
s=Soup(ids,clip=lambda c:c[:,1]<8.5); view(s,[((0,4.1,-1),(0,4.6,8),70),((0,4.1,4.6),(0,4.6,9),80),((3,4.1,3),(0,4,9),70),((0,5,16),(0,5,8),60)],'e_gate.jpg')
