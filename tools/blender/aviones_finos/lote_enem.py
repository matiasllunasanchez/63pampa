# Arma las hojas de los aviones enemigos con los cuadros sueltos de <trabajo>/horno/out/<hoja> (los hornea hornear_hoja.py con LUZ=1)
import lote,sys
S=lote.S; c0=lote.cuadro
def una(n,R,K,k=2):
    import re
    lote.cuadro=lambda p,k_: c0(re.sub(r'f_(\d+)_(\d+)$',lambda m:'f_%d'%(int(m[1])*K+int(m[2])),p),k_)
    print(n,lote.arma('enemies/'+n,S+'/horno/out/'+n,('',R,K),k),'KB',flush=True)
from multiprocessing import Pool
if __name__=='__main__':
    with Pool(3) as p: p.starmap(una,[('harrier',5,25),('harrier_cola',9,25),('harrier_pasa',21,13),('harrier_turn',1,13),('jet',1,5),('harrier_rear',1,5),('resto_jet',1,1),('chancha',1,9)],1)
